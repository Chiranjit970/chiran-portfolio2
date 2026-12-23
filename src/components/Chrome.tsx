import { useEffect, useRef, useState } from "react";
import { useProgress } from "@react-three/drei";
import { CREAM_SECTIONS, NAV, SECTIONS, LINKS } from "../data";
import { finishIntro, lockScroll, onScrollUpdate, scrollToId } from "../lib/input";
import { IconClose } from "./ui";

export function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return active;
}

/* ------------------------------ Monogram ------------------------------ */

function Monogram({ size = "sm" }: { size?: "sm" | "lg" }) {
  return (
    <span className={`cn-scene ${size === "lg" ? "cn-lg" : ""}`} aria-hidden="true">
      <span className="cn-spin">
        <span className="cn-face">
          <span className="cn-c">C</span>
          <span className="cn-n">N</span>
        </span>
        <span className="cn-face cn-face-back">
          <span className="cn-c">C</span>
          <span className="cn-n">N</span>
        </span>
      </span>
    </span>
  );
}

/* ------------------------------ Loader ------------------------------ */

export function Loader() {
  const [gone, setGone] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [pct, setPct] = useState(0);
  const { active } = useProgress();
  const activeRef = useRef(active);
  activeRef.current = active;

  useEffect(() => {
    const t0 = performance.now();
    let fontsOk = false;
    document.fonts.ready.then(() => (fontsOk = true));
    const id = setInterval(() => {
      const el = performance.now() - t0;
      setPct(Math.min(100, Math.round((el / 1900) * 100)));
      if ((el > 1900 && fontsOk && !activeRef.current) || el > 6500) {
        clearInterval(id);
        setLeaving(true);
        finishIntro();
        setTimeout(() => setGone(true), 1100);
      }
    }, 60);
    lockScroll(true);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (leaving) lockScroll(false);
  }, [leaving]);

  if (gone) return null;
  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#060b16]"
      style={{
        transition: "opacity 1s ease, transform 1.1s cubic-bezier(.7,0,.2,1)",
        opacity: leaving ? 0 : 1,
        transform: leaving ? "perspective(900px) translateZ(220px) scale(1.15)" : "none",
        pointerEvents: leaving ? "none" : "auto",
      }}
    >
      <Monogram size="lg" />
      <p className="mt-14 font-display text-3xl tracking-tight">
        Chiran <em className="text-gold">Nath</em>
      </p>
      <p className="mt-2 text-xs uppercase tracking-[0.3em] text-mute">Building the experience</p>
      <div className="mt-8 h-[2px] w-56 overflow-hidden rounded bg-white/10">
        <div className="h-full bg-gradient-to-r from-gold-deep to-gold transition-all duration-150" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

/* ------------------------------ Nav ------------------------------ */

export function Nav() {
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const active = useActiveSection(SECTIONS.map((s) => s.id));
  const mapped = active === "process" ? "whatido" : active;
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return onScrollUpdate((y, progress) => {
      if (bar.current) bar.current.style.transform = `scaleX(${progress})`;
      const next = y > 40;
      setSolid((s) => (s === next ? s : next));
    });
  }, []);

  useEffect(() => {
    lockScroll(open);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    setTimeout(() => scrollToId(id), open ? 350 : 0);
  };

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-[70] h-[2px] bg-transparent">
        <div ref={bar} className="h-full origin-left bg-gradient-to-r from-gold-deep via-gold to-[#f6dca0]" style={{ transform: "scaleX(0)" }} />
      </div>
      <header className="fixed inset-x-0 top-0 z-[60] px-4 pt-4 lg:px-8">
        <nav
          className={`mx-auto flex max-w-6xl items-center justify-between rounded-full border px-4 py-2.5 pl-5 transition-all duration-500 ${
            solid ? "border-white/12 bg-[#0a1424]/70 shadow-[0_20px_50px_-20px_rgba(0,0,0,.8)] backdrop-blur-xl" : "border-transparent bg-transparent"
          }`}
        >
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              go("hero");
            }}
            className="flex items-center gap-3"
          >
            <Monogram />
            <span className="font-display text-lg tracking-tight">Chiran Nath</span>
          </a>
          <ul className="hidden items-center gap-1 lg:flex">
            {NAV.map((n) => (
              <li key={n.id}>
                <a
                  href={`#${n.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    go(n.id);
                  }}
                  className={`relative rounded-full px-3.5 py-2 text-[0.82rem] font-medium transition-colors ${
                    mapped === n.id ? "text-gold" : "text-ivory/70 hover:text-ivory"
                  }`}
                >
                  {mapped === n.id && <span className="absolute inset-0 -z-10 rounded-full bg-gold/10 ring-1 ring-gold/30" />}
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2">
            <a href={LINKS.resume} target="_blank" rel="noopener noreferrer" className="btn btn-ghost hidden !px-4 !py-2 !text-[0.8rem] sm:inline-flex">
              Resume
            </a>
            <button
              aria-label="Menu"
              aria-expanded={open}
              onClick={() => setOpen(true)}
              className="flex h-10 w-10 flex-col items-center justify-center gap-[5px] rounded-full border border-white/15 lg:hidden"
            >
              <span className="h-[1.5px] w-5 bg-ivory" />
              <span className="h-[1.5px] w-3.5 self-end bg-gold" style={{ marginRight: 10 }} />
              <span className="h-[1.5px] w-5 bg-ivory" />
            </button>
          </div>
        </nav>
      </header>

      {/* mobile menu */}
      <div
        className="fixed inset-0 z-[90] lg:hidden"
        style={{
          pointerEvents: open ? "auto" : "none",
          perspective: 1200,
          visibility: open ? "visible" : "hidden",
          transition: `visibility 0s linear ${open ? "0s" : "0.8s"}`,
        }}
        aria-hidden={!open}
      >
        <div
          className="absolute inset-0 bg-[#060b16]/96 backdrop-blur-2xl"
          style={{
            opacity: open ? 1 : 0,
            transform: open ? "rotateX(0)" : "rotateX(-18deg) translateY(-30px)",
            transformOrigin: "50% 0",
            transition: "all .6s cubic-bezier(.2,.8,.2,1)",
          }}
        >
          <button aria-label="Close menu" onClick={() => setOpen(false)} className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full border border-white/20">
            <IconClose />
          </button>
          <ul className="flex h-full flex-col justify-center gap-2 px-8">
            {NAV.map((n, i) => (
              <li
                key={n.id}
                style={{
                  opacity: open ? 1 : 0,
                  transform: open ? "none" : "translateY(30px) rotateX(-40deg)",
                  transition: `all .7s cubic-bezier(.2,.8,.2,1) ${120 + i * 60}ms`,
                }}
              >
                <a
                  href={`#${n.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    go(n.id);
                  }}
                  className="flex items-baseline gap-4 py-2 font-display text-4xl tracking-tight"
                >
                  <span className="text-xs text-gold">0{i + 1}</span>
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}

/* ------------------------------ Side HUD ------------------------------ */

export function SideHud() {
  const active = useActiveSection(SECTIONS.map((s) => s.id));
  const idx = SECTIONS.findIndex((s) => s.id === active);
  const onCream = CREAM_SECTIONS.has(active);
  return (
    <aside className="pointer-events-none fixed right-6 top-1/2 z-50 hidden -translate-y-1/2 xl:block" aria-label="Section navigation">
      <ul className="pointer-events-auto flex flex-col items-end gap-3.5">
        {SECTIONS.map((s, i) => (
          <li key={s.id}>
            <button onClick={() => scrollToId(s.id)} className="group flex items-center gap-3" aria-label={s.label}>
              <span
                className={`translate-x-2 text-[0.68rem] font-semibold uppercase tracking-[0.18em] opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 ${
                  i === idx ? (onCream ? "text-[#8c6116]" : "text-gold") : onCream ? "text-[#162133]/80" : "text-ivory/70"
                }`}
              >
                {s.label}
              </span>
              <span
                className={`block rounded-full transition-all duration-500 ${
                  i === idx
                    ? onCream
                      ? "h-5 w-[5px] bg-[#162133] shadow-[0_0_10px_rgba(22,33,51,.45)]"
                      : "h-5 w-[5px] bg-gold shadow-[0_0_14px_rgba(214,165,83,.9)]"
                    : onCream
                      ? "h-[5px] w-[5px] bg-[#162133]/35 group-hover:bg-[#162133]/80"
                      : "h-[5px] w-[5px] bg-ivory/30 group-hover:bg-ivory/70"
                }`}
              />
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}
