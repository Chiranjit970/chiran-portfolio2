import { useEffect, useRef, useState } from "react";
import { ACHIEVEMENTS, CERTS, CERTS_EXTRA, CERTS_MORE, EDUCATION, SCHOOLING, type Cert } from "../data";
import { lockScroll } from "../lib/input";
import { IconChevron, IconClose, Reveal, SectionHead, Tilt } from "./ui";

const clampN = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/* ------------------------------ Education ------------------------------ */

export function Education() {
  return (
    <section id="education" className="theme-cream section overflow-x-clip !py-32 lg:!py-40">
      <div className="cream-bg cream-edge-top cream-edge-bottom" aria-hidden="true" />
      <div className="wrap relative z-[2]">
        <SectionHead label="Education">
          Foundations &amp; <em>next chapter</em>
        </SectionHead>
        <div className="mt-14 grid gap-7 md:grid-cols-2 [perspective:1600px]">
          {EDUCATION.map((e, i) => (
            <Reveal key={e.degree} delay={i * 140} dir={i === 0 ? "left" : "right"}>
              <Tilt max={7} className="glass-cream h-full overflow-hidden p-8 sm:p-10">
                <div className="relative [transform-style:preserve-3d]">
                  <span className="pointer-events-none absolute -right-3 -top-8 select-none font-display text-[6rem] font-semibold leading-none text-[#162133]/[0.06] [transform:translateZ(-30px)]">
                    {i === 0 ? "MBA" : "BCA"}
                  </span>
                  <span
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.16em] [transform:translateZ(40px)] ${
                      i === 0
                        ? "border-[#a34326]/35 bg-[#a34326]/10 text-[#a34326]"
                        : "border-[#0e6f68]/35 bg-[#0e6f68]/10 text-[#0e6f68]"
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                    {e.note}
                  </span>
                  <h3 className="mt-6 max-w-sm font-display text-[1.9rem] leading-[1.1] tracking-tight text-[#162133] [transform:translateZ(50px)]">{e.degree}</h3>
                  <p className="mt-2 text-lg font-medium text-[#8c6116] [transform:translateZ(35px)]">{e.field}</p>
                  <div className="mt-8 border-t border-[#162133]/12 pt-5 text-sm text-[#344257] [transform:translateZ(20px)]">
                    <p className="font-semibold text-[#162133]">{e.school}</p>
                    <p className="mt-1 uppercase tracking-[0.14em] text-[#586477]">{e.period}</p>
                  </div>
                </div>
              </Tilt>
            </Reveal>
          ))}
        </div>

        {/* Schooling & Achievements from resume */}
        <div className="mt-7 grid gap-7 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal delay={160}>
            <div className="glass-cream h-full p-6 sm:p-8">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-[#8c6116]">Prior Schooling</p>
              <div className="mt-5 divide-y divide-[#162133]/10">
                {SCHOOLING.map((s) => (
                  <div key={s.level} className="flex flex-wrap items-baseline justify-between gap-2 py-3.5 first:pt-0 last:pb-0">
                    <div>
                      <h4 className="font-display text-lg text-[#162133]">{s.level}</h4>
                      <p className="text-sm text-[#344257]">{s.school}</p>
                    </div>
                    <div className="text-right">
                      <b className="block font-display text-xl text-[#8c6116]">{s.score}</b>
                      <span className="text-xs uppercase tracking-[0.12em] text-[#586477]">{s.period}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal delay={240}>
            <div className="glass-cream h-full p-6 sm:p-8">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-[#8c6116]">Achievements &amp; Activities</p>
              <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                {ACHIEVEMENTS.map((a) => (
                  <li key={a.title} className="border-l-2 border-[#8c6116]/45 pl-4">
                    <b className="block font-display text-[1.05rem] leading-snug text-[#162133]">{a.title}</b>
                    <span className="mt-0.5 block text-xs text-[#435066]">{a.sub}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ Certifications (3D coverflow) ------------------------------ */

function Lightbox({ cert, onClose }: { cert: Cert | null; onClose: () => void }) {
  useEffect(() => {
    if (!cert) return;
    lockScroll(true);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => {
      lockScroll(false);
      window.removeEventListener("keydown", esc);
    };
  }, [cert, onClose]);
  if (!cert) return null;
  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center bg-[#04070f]/90 p-4 backdrop-blur-xl [perspective:1400px]" onClick={onClose} role="dialog" aria-modal="true" aria-label={cert.title}>
      <button aria-label="Close" onClick={onClose} className="absolute right-5 top-5 flex h-12 w-12 items-center justify-center rounded-full border border-white/25 transition hover:border-gold hover:text-gold">
        <IconClose />
      </button>
      <figure className="max-w-4xl [animation:lbIn_.7s_cubic-bezier(.2,.8,.2,1)_both]" onClick={(e) => e.stopPropagation()}>
        <img src={cert.img} alt={`${cert.org} certificate`} className="max-h-[78vh] w-full rounded-[0.65rem] border border-white/15 bg-white object-contain shadow-[0_60px_120px_-30px_rgba(0,0,0,.95)]" />
        <figcaption className="mt-5 text-center">
          <b className="block font-display text-2xl">{cert.org}</b>
          <span className="text-sm text-mute">{cert.title}</span>
        </figcaption>
      </figure>
    </div>
  );
}

export function Certifications() {
  const [more, setMore] = useState(false);
  const list = more ? [...CERTS, ...CERTS_MORE] : CERTS;
  const stage = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const scrims = useRef<(HTMLDivElement | null)[]>([]);
  const st = useRef({ pos: 0, target: 0, down: false, lastX: 0, moved: 0, vel: 0 });
  const wakeRef = useRef<(() => void) | null>(null);
  const visRef = useRef(false);
  const [dim, setDim] = useState({ w: 420 });
  const [idx, setIdx] = useState(0);
  const [open, setOpen] = useState<Cert | null>(null);
  const n = list.length;
  const nRef = useRef(n);
  nRef.current = n;

  useEffect(() => {
    const el = stage.current!;
    const calc = () => {
      setDim({ w: clampN(el.clientWidth * 0.68, 230, 470) });
      wakeRef.current?.();
    };
    calc();
    const ro = new ResizeObserver(calc);
    ro.observe(el);
    const io = new IntersectionObserver(
      ([e]) => {
        visRef.current = e.isIntersecting;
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
    const w = dim.w;
    const draw = () => {
      const s = st.current;
      cards.current.forEach((c, i) => {
        if (!c) return;
        const o = i - s.pos;
        const ax = Math.abs(o);
        const sign = Math.sign(o);
        const tx = ax <= 1 ? o * w * 0.66 : sign * (w * 0.66 + (ax - 1) * w * 0.26);
        const tz = -Math.min(ax, 3) * 170;
        const ry = clampN(-o * 44, -62, 62);
        const sc = 1 - Math.min(ax, 3) * 0.05;
        const op = clampN(1.15 - ax * 0.3, 0, 1);
        c.style.transform = `translate(-50%,-50%) translate3d(${tx.toFixed(1)}px,0,${tz.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
        c.style.opacity = op.toFixed(2);
        c.style.zIndex = String(Math.round(100 - ax * 10));
        c.style.pointerEvents = op < 0.05 ? "none" : "auto";
        const scrim = scrims.current[i];
        if (scrim) {
          scrim.style.opacity = (ax < 0.4 ? 0 : Math.min(ax, 2.5) * 0.18).toFixed(2);
        }
      });
      const k = clampN(Math.round(s.target), 0, nRef.current - 1);
      if (k !== last) {
        last = k;
        setIdx(k);
      }
    };
    const loop = (t: number) => {
      raf = 0;
      if (!alive) return;
      const dt = Math.min(0.05, Math.max(0.001, (t - lastT) / 1000));
      lastT = t;
      const s = st.current;
      // Frame-rate-independent damping (matches 0.11 @ 60Hz across 60/90/120/144Hz)
      if (!s.down) s.pos += (s.target - s.pos) * (1 - Math.exp(-7.0 * dt));
      draw();
      const settled = !s.down && Math.abs(s.target - s.pos) < 0.002;
      if (!settled && (visRef.current || s.down)) {
        raf = requestAnimationFrame(loop);
      } else if (settled && Math.abs(s.target - s.pos) > 0) {
        s.pos = s.target;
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
  }, [dim.w, n]);

  useEffect(() => {
    st.current.target = clampN(st.current.target, 0, n - 1);
    wakeRef.current?.();
  }, [n]);

  const step = (d: number) => {
    const s = st.current;
    s.target = clampN(Math.round(s.target) + d, 0, nRef.current - 1);
    wakeRef.current?.();
  };

  const onDown = (e: React.PointerEvent) => {
    const s = st.current;
    s.down = true;
    s.lastX = e.clientX;
    s.moved = 0;
    s.vel = 0;
    // NOTE: no pointer capture yet — it would retarget the click away from the card.
    wakeRef.current?.();
  };
  const onMove = (e: React.PointerEvent) => {
    const s = st.current;
    if (!s.down) return;
    const dx = e.clientX - s.lastX;
    s.lastX = e.clientX;
    const was = s.moved;
    s.moved += Math.abs(dx);
    if (was <= 6 && s.moved > 6) (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    const dp = -dx / (dim.w * 0.6);
    s.pos = clampN(s.pos + dp, -0.3, nRef.current - 0.7);
    s.vel = dp;
    s.target = s.pos;
    wakeRef.current?.();
  };
  const onUp = () => {
    const s = st.current;
    if (!s.down) return;
    s.down = false;
    s.target = clampN(Math.round(s.pos + s.vel * 6), 0, nRef.current - 1);
    wakeRef.current?.();
  };
  const click = (i: number) => {
    const s = st.current;
    if (s.moved > 8) return;
    if (Math.abs(i - s.pos) < 0.5) setOpen(list[i]);
    else {
      s.target = i;
      wakeRef.current?.();
    }
  };

  return (
    <section id="certifications" className="section overflow-hidden">
      <div className="wrap relative z-[2]">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHead label="Certifications">
            Priority <em>certifications</em>
          </SectionHead>
          <Reveal delay={150}>
            <div className="flex items-center gap-4">
              <button onClick={() => step(-1)} aria-label="Previous certificate" className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 transition hover:border-gold hover:bg-gold/10 hover:text-gold">
                <IconChevron dir="left" />
              </button>
              <button onClick={() => step(1)} aria-label="Next certificate" className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 transition hover:border-gold hover:bg-gold/10 hover:text-gold">
                <IconChevron />
              </button>
              <span className="ml-2 font-display text-lg text-mute">
                <b className="text-2xl text-ivory">{String(idx + 1).padStart(2, "0")}</b> / {String(n).padStart(2, "0")}
              </span>
            </div>
          </Reveal>
        </div>
      </div>

      <div
        ref={stage}
        tabIndex={0}
        aria-label="Certificates"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
          if (e.key === "Enter") setOpen(list[Math.round(st.current.target)]);
        }}
        className="relative z-[2] mt-12 cursor-grab touch-pan-y select-none outline-none active:cursor-grabbing"
        style={{ height: dim.w * 0.74 + 150, perspective: 1500 }}
      >
        <div className="pointer-events-none absolute inset-x-0 bottom-4 mx-auto h-20 w-[60%] rounded-[50%] bg-gold/15 blur-3xl" />
        {list.map((c, i) => (
          <div
            key={c.img}
            ref={(el) => {
              cards.current[i] = el;
            }}
            onClick={() => click(i)}
            className="absolute left-1/2 top-[42%]"
            style={{ width: dim.w, transformStyle: "preserve-3d", willChange: "transform, opacity" }}
          >
            <div className="relative overflow-hidden rounded-[0.7rem] border border-white/15 bg-[#0c1528] shadow-[0_50px_80px_-30px_rgba(0,0,0,.95)]">
              <img src={c.img} alt={`${c.org} — ${c.title}`} draggable={false} loading="lazy" className="aspect-[4/3] w-full bg-white object-cover" />
              <div className="border-t border-gold/30 bg-gradient-to-b from-[#142340] to-[#0c1528] px-5 py-4">
                <b className="block truncate text-[0.95rem]">{c.org}</b>
                <span className="mt-0.5 block truncate text-xs text-mute">{c.title}</span>
              </div>
              <div
                ref={(el) => {
                  scrims.current[i] = el;
                }}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[#060b16]"
                style={{ opacity: 0 }}
              />
            </div>
            {/* reflection */}
            <div
              className="pointer-events-none absolute left-0 right-0 top-full mt-3 h-24 overflow-hidden rounded-[0.7rem] opacity-25"
              style={{ transform: "scaleY(-1)", WebkitMaskImage: "linear-gradient(to top, rgba(0,0,0,.6), transparent 70%)", maskImage: "linear-gradient(to top, rgba(0,0,0,.6), transparent 70%)" }}
            >
              <img src={c.img} alt="" className="aspect-[4/3] w-full object-cover" />
            </div>
          </div>
        ))}
      </div>

      <div className="wrap relative z-[2] mt-4 flex flex-col items-center gap-5">
        <p className="text-xs uppercase tracking-[0.25em] text-mute">Drag · click the centre card to enlarge</p>
        <button onClick={() => setMore((m) => !m)} aria-expanded={more} className="btn btn-ghost">
          {more ? "Show fewer certifications" : `Additional Certifications (+${CERTS_MORE.length})`}
        </button>
        <p className="text-center text-xs text-mute">
          Also certified: {CERTS_EXTRA.map((x) => `${x.title} (${x.org})`).join(" · ")}
        </p>
      </div>
      <Lightbox cert={open} onClose={() => setOpen(null)} />
    </section>
  );
}
