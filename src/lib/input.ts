import Lenis from "lenis";
import { flags, intro, mouse, scroll } from "./store";

let lenis: Lenis | null = null;

type ScrollListener = (y: number, progress: number) => void;
const scrollListeners = new Set<ScrollListener>();

export function onScrollUpdate(fn: ScrollListener) {
  scrollListeners.add(fn);
  fn(scroll.y, scroll.progress);
  return () => {
    scrollListeners.delete(fn);
  };
}

/** Wires pointer + scroll (Lenis smooth scrolling) into the shared mutable stores. */
export function initInput() {
  const onMove = (e: PointerEvent) => {
    mouse.cx = e.clientX;
    mouse.cy = e.clientY;
    mouse.nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    mouse.ny = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
    mouse.moved = true;
  };
  const updateLimit = () => {
    scroll.vh = window.innerHeight;
    scroll.limit = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    flags.mobile = window.matchMedia("(max-width: 767px)").matches;
    flags.dpr = window.devicePixelRatio || 1;
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("resize", updateLimit, { passive: true });
  const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(updateLimit) : null;
  ro?.observe(document.documentElement);
  updateLimit();

  if (!flags.reduced) {
    lenis = new Lenis({
      duration: 1.05,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: false,
    });
  }

  let raf = 0;
  let last = window.scrollY;
  let lastT = performance.now();
  let lastProgress = -1;
  let nativeScrollDirty = true;
  const onNativeScroll = () => {
    nativeScrollDirty = true;
  };
  if (!lenis) {
    window.addEventListener("scroll", onNativeScroll, { passive: true });
  }
  const emitScroll = (y: number) => {
    scroll.progress = Math.min(1, Math.max(0, y / scroll.limit));
    if (Math.abs(scroll.progress - lastProgress) > 0.00025 || (y === 0 && lastProgress !== 0)) {
      lastProgress = scroll.progress;
      scrollListeners.forEach((fn) => fn(y, scroll.progress));
    }
  };
  const loop = (t: number) => {
    const dt = Math.min(0.05, Math.max(0.001, (t - lastT) / 1000));
    lastT = t;

    lenis?.raf(t);
    const y = lenis ? window.scrollY : nativeScrollDirty ? window.scrollY : last;
    nativeScrollDirty = false;

    const rawVel = y - last;
    scroll.vel = rawVel;
    // Frame-rate-independent velocity smoothing (matches 0.12 @ 60Hz across 60/90/120/144Hz)
    const velAlpha = 1 - Math.exp(-7.67 * dt);
    scroll.svel += (rawVel - scroll.svel) * velAlpha;
    if (Math.abs(scroll.svel) < 0.01 && rawVel === 0) scroll.svel = 0;
    if (y !== last) {
      last = y;
      scroll.y = y;
      emitScroll(y);
    }

    // idle drift for touch devices (no hover pointer)
    if (flags.coarse && !mouse.moved) {
      mouse.nx = Math.sin(t * 0.0004) * 0.5;
      mouse.ny = Math.cos(t * 0.0003) * 0.3;
    }
    // Frame-rate-independent pointer smoothing (matches 0.07 @ 60Hz)
    const mAlpha = 1 - Math.exp(-4.35 * dt);
    const dx = mouse.nx - mouse.sx;
    const dy = mouse.ny - mouse.sy;
    if (Math.abs(dx) > 1e-4) mouse.sx += dx * mAlpha;
    else mouse.sx = mouse.nx;
    if (Math.abs(dy) > 1e-4) mouse.sy += dy * mAlpha;
    else mouse.sy = mouse.ny;

    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(raf);
    ro?.disconnect();
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("resize", updateLimit);
    if (!lenis) window.removeEventListener("scroll", onNativeScroll);
    lenis?.destroy();
    lenis = null;
  };
}

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: id === "hero" ? 0 : -10, duration: 1.7 });
  else el.scrollIntoView({ behavior: "smooth" });
}

export function lockScroll(lock: boolean) {
  document.body.classList.toggle("no-scroll", lock);
  if (lenis) lock ? lenis.stop() : lenis.start();
}

export function finishIntro() {
  if (intro.done) return;
  intro.done = true;
  intro.t0 = performance.now();
  document.documentElement.setAttribute("data-ready", "true");
}
