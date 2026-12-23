import { useEffect, useRef, useState } from "react";
import { SERVICES, STEPS } from "../data";
import { Stage } from "../three/common";
import { Bars, Gears, Lattice, Neural } from "../three/ServiceObjects";
import ProcessScene from "../three/ProcessScene";
import { Reveal, SectionHead, Tilt, useHoverRef } from "./ui";

function ServiceCard({ i }: { i: number }) {
  const s = SERVICES[i];
  const h = useHoverRef();
  const vis = useRef(true);
  const Obj = [Gears, Bars, Neural, Lattice][i];
  return (
    <Reveal delay={i * 110} className="h-full">
      <Tilt max={8} onHover={h.set} className="card3d-cream group h-full">
        <div className="relative [transform-style:preserve-3d]">
          <div className="absolute right-5 top-4 z-10 font-display text-5xl text-[#162133]/[0.08] [transform:translateZ(40px)]">0{i + 1}</div>
          <Stage visRef={vis} cam={[0, 0, 6.2]} fov={38} className="h-52 w-full">
            <Obj hover={h.ref} visible={vis} />
          </Stage>
          <div className="px-6 pb-7 [transform:translateZ(30px)]">
            <h3 className="font-display text-[1.65rem] leading-tight tracking-tight text-[#162133]">{s.title}</h3>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-[#344257]">{s.text}</p>
            <div className="mt-5 h-px w-12 bg-[#8c6116] transition-all duration-500 group-hover:w-full" />
          </div>
        </div>
      </Tilt>
    </Reveal>
  );
}

export function WhatIDo() {
  return (
    <section id="whatido" className="theme-cream section overflow-x-clip">
      <div className="cream-bg cream-bg-warm" aria-hidden="true">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#8c6116]/25 to-transparent" />
      </div>
      <div className="wrap relative z-[2]">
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
  const vis = useRef(true);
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
    <section id="process" className="theme-cream section overflow-x-clip !pt-16">
      <div className="cream-bg" aria-hidden="true">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#8c6116]/20 to-transparent" />
      </div>
      <div className="wrap relative z-[2]">
        <SectionHead label="How I work" sub="A repeatable path from a messy workflow to a measurable one. Scroll through it — the 3D route lights up one stage at a time.">
          From friction to <em>flow</em>
        </SectionHead>

        <div className="mt-14 grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <div className="lg:sticky lg:top-24 lg:h-[72vh]">
            <div className="card3d-cream relative h-[340px] overflow-hidden sm:h-[420px] lg:h-full">
              <Stage domRef={stageRef} visRef={vis} cam={[0, 0, 8.2]} fov={40} className="absolute inset-0">
                <ProcessScene active={ref} track={stageRef} visible={vis} />
              </Stage>
              <div className="pointer-events-none absolute left-5 top-5 flex items-center gap-3 text-[0.68rem] font-semibold uppercase tracking-[0.25em] text-[#8c6116]">
                <span className="dot-pulse h-2 w-2 rounded-full bg-[#8c6116] text-[#8c6116]" />
                Live process route
              </div>
              <div className="pointer-events-none absolute bottom-5 left-5 right-5 flex items-center justify-between text-[0.72rem] font-medium text-[#435066]">
                <span>
                  <i className="mr-2 inline-block h-2 w-2 rounded-[2px] bg-[#b85232]" />
                  Unstructured work
                </span>
                <span>
                  <i className="mr-2 inline-block h-2 w-2 rounded-[2px] bg-[#9d6c18]" />
                  Streamlined work
                </span>
              </div>
            </div>
          </div>

          <ol className="relative">
            <div className="absolute bottom-0 left-[1.15rem] top-0 hidden w-px bg-gradient-to-b from-transparent via-[#162133]/18 to-transparent sm:block" />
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
                    active === i
                      ? "scale-125 border-[#162133] bg-[#162133] text-[#f8f1d4] shadow-[0_10px_24px_-6px_rgba(22,33,51,0.5)]"
                      : active > i
                        ? "border-[#8c6116]/65 bg-[#faf4dc] text-[#8c6116]"
                        : "border-[#162133]/20 bg-[#f8f1d4]/70 text-[#586477]"
                  }`}
                >
                  {s.n}
                </span>
                <div
                  className={`w-full transition-all duration-700 ${active === i ? "translate-x-0 opacity-100" : "translate-x-3 opacity-40"}`}
                  style={{ transform: active === i ? "perspective(900px) rotateY(0)" : "perspective(900px) rotateY(-8deg)" }}
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#8c6116]">Step {s.n}</p>
                  <h3 className="mt-3 font-display text-4xl tracking-tight text-[#162133] md:text-5xl">{s.title}</h3>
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
