import { useEffect, useRef, useState } from "react";
import { SERVICES, STEPS } from "../data";
import { Stage } from "../three/common";
import { Bars, Gears, Lattice, Neural } from "../three/ServiceObjects";
import ProcessScene from "../three/ProcessScene";
import { Reveal, SectionHead, Tilt, useHoverRef } from "./ui";

function ServiceCard({ i }: { i: number }) {
  const s = SERVICES[i];
  const h = useHoverRef();
  const Obj = [Gears, Bars, Neural, Lattice][i];
  return (
    <Reveal delay={i * 110} className="h-full">
      <Tilt max={8} onHover={h.set} className="card3d group h-full">
        <div className="relative [transform-style:preserve-3d]">
          <div className="absolute right-5 top-4 z-10 font-display text-5xl text-white/[0.06] [transform:translateZ(40px)]">0{i + 1}</div>
          <Stage cam={[0, 0, 6.2]} fov={38} className="h-52 w-full">
            <Obj hover={h.ref} />
          </Stage>
          <div className="px-6 pb-7 [transform:translateZ(30px)]">
            <h3 className="font-display text-[1.65rem] leading-tight tracking-tight">{s.title}</h3>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-[#aebad0]">{s.text}</p>
            <div className="mt-5 h-px w-12 bg-gold transition-all duration-500 group-hover:w-full" />
          </div>
        </div>
      </Tilt>
    </Reveal>
  );
}

export function WhatIDo() {
  return (
    <section id="whatido" className="section">
      <div className="wrap">
        <SectionHead label="What I Do">
          Where I add <em>value</em>
        </SectionHead>
        <div className="mt-16 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {SERVICES.map((_, i) => (
            <ServiceCard key={i} i={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function Process() {
  const [active, setActive] = useState(0);
  const ref = useRef(0);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const stageRef = useRef<HTMLDivElement>(null);
  ref.current = active;

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
        });
      },
      { rootMargin: "-42% 0px -42% 0px" },
    );
    items.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section id="process" className="section !pt-10">
      <div className="wrap">
        <SectionHead label="How I work" sub="A repeatable path from a messy workflow to a measurable one. Scroll through it — the 3D route lights up one stage at a time.">
          From friction to <em>flow</em>
        </SectionHead>

        <div className="mt-14 grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <div className="lg:sticky lg:top-24 lg:h-[72vh]">
            <div className="card3d relative h-[340px] overflow-hidden sm:h-[420px] lg:h-full">
              <Stage domRef={stageRef} cam={[0, 0, 8.2]} fov={40} className="absolute inset-0">
                <ProcessScene active={ref} track={stageRef} />
              </Stage>
              <div className="pointer-events-none absolute left-5 top-5 flex items-center gap-3 text-[0.68rem] uppercase tracking-[0.25em] text-gold">
                <span className="dot-pulse h-2 w-2 rounded-full bg-gold text-gold" />
                Live process route
              </div>
              <div className="pointer-events-none absolute bottom-5 left-5 right-5 flex items-center justify-between text-[0.7rem] text-mute">
                <span>
                  <i className="mr-2 inline-block h-2 w-2 rounded-sm bg-coral" />
                  Unstructured work
                </span>
                <span>
                  <i className="mr-2 inline-block h-2 w-2 rounded-sm bg-gold" />
                  Streamlined work
                </span>
              </div>
            </div>
          </div>

          <ol className="relative">
            <div className="absolute bottom-0 left-[1.15rem] top-0 hidden w-px bg-gradient-to-b from-transparent via-white/15 to-transparent sm:block" />
            {STEPS.map((s, i) => (
              <li
                key={s.n}
                data-i={i}
                ref={(el) => {
                  items.current[i] = el;
                }}
                className="relative flex min-h-[40vh] items-center sm:pl-14 lg:min-h-[62vh]"
              >
                <span
                  className={`absolute left-0 top-1/2 hidden h-[2.3rem] w-[2.3rem] -translate-y-1/2 items-center justify-center rounded-full border text-xs font-semibold transition-all duration-500 sm:flex ${
                    active === i ? "scale-125 border-gold bg-gold text-[#1a1204] shadow-[0_0_30px_rgba(214,165,83,.7)]" : active > i ? "border-gold/60 text-gold" : "border-white/20 text-mute"
                  }`}
                >
                  {s.n}
                </span>
                <div
                  className={`w-full transition-all duration-700 ${active === i ? "translate-x-0 opacity-100" : "translate-x-3 opacity-35"}`}
                  style={{ transform: active === i ? "perspective(900px) rotateY(0)" : "perspective(900px) rotateY(-8deg)" }}
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">Step {s.n}</p>
                  <h3 className="mt-3 font-display text-4xl tracking-tight md:text-5xl">{s.title}</h3>
                  <p className="lead mt-4 max-w-md">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
