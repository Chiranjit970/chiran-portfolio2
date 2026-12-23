import Lenis from "lenis";
import { flags, intro, mouse, scroll } from "./store";

let lenis: Lenis | null = null;

/** Wires pointer + scroll (Lenis smooth scrolling) into the shared mutable stores. */
export function initInput() {
  const onMove = (e: PointerEvent) => {
    mouse.cx = e.clientX;
    mouse.cy = e.clientY;
    mouse.nx = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.ny = -((e.clientY / window.innerHeight) * 2 - 1);
    mouse.moved = true;
  };
  const onResize = () => {
    scroll.vh = window.innerHeight;
    scroll.limit = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    flags.mobile = window.matchMedia("(max-width: 767px)").matches;
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("resize", onResize);
  onResize();

  if (!flags.reduced) {
    lenis = new Lenis({
      duration: 1.1,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
  }

  let raf = 0;
  let last = window.scrollY;
  let limitTick = 0;
  const loop = (t: number) => {
    lenis?.raf(t);
    const y = window.scrollY;
    scroll.vel = y - last;
    scroll.svel += (scroll.vel - scroll.svel) * 0.12;
    last = y;
    scroll.y = y;
    if (limitTick++ % 30 === 0) scroll.limit = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scroll.progress = Math.min(1, Math.max(0, y / scroll.limit));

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
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("resize", onResize);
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
