import { useCallback, useEffect, useRef, useState } from "react";
import { EXPERIENCE } from "../data";
import { IconChevron, Reveal, SectionHead } from "./ui";

const N = EXPERIENCE.length;
const STEP = 360 / N;
const clampN = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** A 3D cylinder of experience cards: drag, swipe, use the arrows or keyboard. */
export default function Experience() {
  const stage = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const scrims = useRef<(HTMLDivElement | null)[]>([]);
  const st = useRef({ angle: 0, target: 0, down: false, lastX: 0, vel: 0 });
  const auto = useRef({ hover: false, visible: false, touched: false });
  const wakeRef = useRef<(() => void) | null>(null);
  const [active, setActive] = useState(0);
  const [dim, setDim] = useState({ w: 340, h: 480, R: 420 });

  useEffect(() => {
    const el = stage.current!;
    const calc = () => {
      const cw = el.clientWidth;
      const w = clampN(cw * 0.8, 240, 370);
      const R = (w * 1.12) / (2 * Math.tan(Math.PI / N));
      setDim({ w, h: w < 300 ? 520 : 490, R });
      wakeRef.current?.();
    };
    calc();
    const ro = new ResizeObserver(calc);
    ro.observe(el);
    const io = new IntersectionObserver(
      ([e]) => {
        auto.current.visible = e.isIntersecting;
        if (e.isIntersecting) wakeRef.current?.();
      },
      { rootMargin: "160px 0px", threshold: 0.05 },
    );
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  useEffect(() => {
    let raf = 0;
    let alive = true;
    let last = -1;
    let lastT = performance.now();
    let prevAngle = Number.NaN;
    const draw = () => {
      const s = st.current;
      if (ring.current) ring.current.style.transform = `translateZ(${-dim.R}px) rotateY(${s.angle.toFixed(2)}deg)`;
      if (Number.isNaN(prevAngle) || Math.abs(s.angle - prevAngle) > 0.02) {
        prevAngle = s.angle;
        cards.current.forEach((c, i) => {
          if (!c) return;
          const a = ((((i * STEP + s.angle) % 360) + 540) % 360) - 180;
          const f = Math.cos((a * Math.PI) / 180);
          const o = 0.18 + 0.82 * Math.pow(Math.max(0, (f + 1) / 2), 2.4);
          c.style.opacity = o.toFixed(2);
          c.style.pointerEvents = f > 0.6 ? "auto" : "none";
          const sc = scrims.current[i];
          if (sc) {
            const dimOp = f > 0.96 ? 0 : 0.48 * (1 - Math.max(0, f));
            sc.style.opacity = dimOp.toFixed(2);
          }
        });
      }
      const idx = (((Math.round(-s.target / STEP) % N) + N) % N) as number;
      if (idx !== last) {
        last = idx;
        setActive(idx);
      }
    };
    const loop = (t: number) => {
      raf = 0;
      if (!alive) return;
      const dt = Math.min(0.05, Math.max(0.001, (t - lastT) / 1000));
      lastT = t;
      const s = st.current;
      // Frame-rate-independent damping (matches 0.095 @ 60Hz across 60/90/120/144Hz)
      if (!s.down) s.angle += (s.target - s.angle) * (1 - Math.exp(-6.0 * dt));
      draw();
      const settled = !s.down && Math.abs(s.target - s.angle) < 0.04;
      if (!settled && (auto.current.visible || s.down)) {
        raf = requestAnimationFrame(loop);
      } else if (settled && Math.abs(s.target - s.angle) > 0) {
        s.angle = s.target;
        draw();
      }
    };
    const wake = () => {
      if (!alive || raf) return;
      lastT = performance.now();
      raf = requestAnimationFrame(loop);
    };
    wakeRef.current = wake;
    draw();
    wake();
    return () => {
      alive = false;
      wakeRef.current = null;
      if (raf) cancelAnimationFrame(raf);
    };
  }, [dim.R]);

  const go = useCallback((dir: number) => {
    const s = st.current;
    s.target = (Math.round(s.target / STEP) - dir) * STEP;
    wakeRef.current?.();
  }, []);
  const goTo = (i: number) => {
    const s = st.current;
    // shortest rotation to bring card i to the front
    const cur = Math.round(-s.target / STEP);
    let diff = i - (((cur % N) + N) % N);
    if (diff > N / 2) diff -= N;
    if (diff < -N / 2) diff += N;
    s.target = -(cur + diff) * STEP;
    auto.current.touched = true;
    wakeRef.current?.();
  };

  // gentle auto-advance until the user interacts
  useEffect(() => {
    const id = setInterval(() => {
      const a = auto.current;
      if (a.visible && !a.hover && !a.touched && !st.current.down) go(1);
    }, 4800);
    return () => clearInterval(id);
  }, [go]);

  const onDown = (e: React.PointerEvent) => {
    const s = st.current;
    s.down = true;
    s.lastX = e.clientX;
    s.vel = 0;
    auto.current.touched = true;
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    wakeRef.current?.();
  };
  const onMove = (e: React.PointerEvent) => {
    const s = st.current;
    if (!s.down) return;
    const dx = e.clientX - s.lastX;
    s.lastX = e.clientX;
    s.angle += dx * 0.32;
    s.vel = dx * 0.32;
    s.target = s.angle;
    wakeRef.current?.();
  };
  const onUp = () => {
    const s = st.current;
    if (!s.down) return;
    s.down = false;
    s.target = Math.round((s.angle + s.vel * 7) / STEP) * STEP;
    wakeRef.current?.();
  };

  return (
    <section id="experience" className="section relative z-[2] overflow-hidden">
      <div className="wrap">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHead label="Experience">
            Where I&apos;ve <em>worked</em>
          </SectionHead>
          <Reveal delay={150}>
            <div className="flex items-center gap-4">
              <button onClick={() => (go(-1), (auto.current.touched = true))} aria-label="Previous" className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 transition hover:border-gold hover:bg-gold/10 hover:text-gold">
                <IconChevron dir="left" />
              </button>
              <button onClick={() => (go(1), (auto.current.touched = true))} aria-label="Next" className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 transition hover:border-gold hover:bg-gold/10 hover:text-gold">
                <IconChevron />
              </button>
              <span className="ml-2 font-display text-lg text-mute">
                <b className="text-2xl text-ivory">{String(active + 1).padStart(2, "0")}</b> / {String(N).padStart(2, "0")}
              </span>
            </div>
          </Reveal>
        </div>
      </div>

      <div
        ref={stage}
        tabIndex={0}
        role="group"
        aria-roledescription="carousel"
        aria-label="Experience"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onPointerEnter={() => (auto.current.hover = true)}
        onPointerLeave={() => (auto.current.hover = false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(1);
          if (e.key === "ArrowLeft") go(-1);
        }}
        className="relative mx-auto mt-10 cursor-grab touch-pan-y select-none outline-none active:cursor-grabbing"
        style={{ height: dim.h + 90, perspective: 2300, perspectiveOrigin: "50% 40%" }}
      >
        {/* floor glow */}
        <div className="pointer-events-none absolute inset-x-0 bottom-6 mx-auto h-24 w-[70%] rounded-[50%] bg-gold/20 blur-3xl" />
        <div ref={ring} className="absolute left-1/2 top-12" style={{ transformStyle: "preserve-3d", width: 0, height: 0 }}>
          {EXPERIENCE.map((x, i) => (
            <div
              key={i}
              ref={(el) => {
                cards.current[i] = el;
              }}
              className="absolute"
              style={{
                width: dim.w,
                height: dim.h,
                left: -dim.w / 2,
                top: 0,
                transform: `rotateY(${i * STEP}deg) translateZ(${dim.R}px)`,
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
              }}
            >
              <div
                className="relative flex h-full flex-col overflow-hidden rounded-[1.7rem] border border-white/12 p-7 shadow-[0_40px_80px_-30px_rgba(0,0,0,.9)]"
                style={{
                  background: "linear-gradient(160deg, rgba(34,52,86,.96), rgba(12,21,40,.98) 60%)",
                }}
              >
                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold to-transparent" />
                <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gold/10 blur-2xl" />
                <div className="flex items-start justify-between">
                  <span className="font-display text-6xl leading-none text-white/[0.09]">{String(i + 1).padStart(2, "0")}</span>
                  <span className="rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-gold">{x.kind}</span>
                </div>
                <h3 className="mt-5 font-display text-[1.65rem] leading-[1.1] tracking-tight">{x.role}</h3>
                {x.sub && <p className="mt-1.5 text-[0.85rem] text-teal">{x.sub}</p>}
                <p className="mt-4 text-[0.98rem] font-semibold text-gold">{x.org}</p>
                <p className="mt-1 text-[0.8rem] uppercase tracking-[0.12em] text-mute">{x.period}</p>
                {x.bullets && (
                  <ul className="mt-4 space-y-1.5 border-t border-white/10 pt-3.5 text-[0.78rem] leading-snug text-[#b9c4d8]">
                    {x.bullets.map((b) => (
                      <li key={b} className="flex gap-2.5">
                        <span className="mt-[0.4rem] h-1 w-1 shrink-0 rounded-full bg-gold" />
                        {b}
                      </li>
                    ))}
                  </ul>
                )}
                <div
                  ref={(el) => {
                    scrims.current[i] = el;
                  }}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[1.7rem] bg-[#060b16]"
                  style={{ opacity: 0 }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-2 flex items-center justify-center gap-2.5" role="tablist" aria-label="Choose experience">
        {EXPERIENCE.map((x, i) => (
          <button
            key={i}
            role="tab"
            aria-selected={active === i}
            aria-label={x.org}
            onClick={() => goTo(i)}
            className={`h-1.5 rounded-full transition-all duration-500 ${active === i ? "w-10 bg-gold" : "w-1.5 bg-white/25 hover:bg-white/50"}`}
          />
        ))}
      </div>
      <p className="mt-5 text-center text-xs uppercase tracking-[0.25em] text-mute">Drag to rotate</p>
    </section>
  );
}
