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
  let lastProgress = -1;
  const emitScroll = (y: number) => {
    scroll.progress = Math.min(1, Math.max(0, y / scroll.limit));
    if (Math.abs(scroll.progress - lastProgress) > 0.0004 || (y === 0 && lastProgress !== 0)) {
      lastProgress = scroll.progress;
      scrollListeners.forEach((fn) => fn(y, scroll.progress));
    }
  };
  const loop = (t: number) => {
    lenis?.raf(t);
    const y = window.scrollY;
    scroll.vel = y - last;
    scroll.svel += (scroll.vel - scroll.svel) * 0.12;
    if (Math.abs(scroll.svel) < 0.01) scroll.svel = 0;
    last = y;
    scroll.y = y;
    emitScroll(y);

    // idle drift for touch devices (no hover pointer)
    if (flags.coarse && !mouse.moved) {
      mouse.nx = Math.sin(t * 0.0004) * 0.5;
      mouse.ny = Math.cos(t * 0.0003) * 0.3;
    }
    mouse.sx += (mouse.nx - mouse.sx) * 0.07;
    mouse.sy += (mouse.ny - mouse.sy) * 0.07;
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(raf);
    ro?.disconnect();
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("resize", updateLimit);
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
