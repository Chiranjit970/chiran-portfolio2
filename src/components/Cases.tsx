import { useRef, useState } from "react";
import { CASES, CASE_FILTERS, type CaseStudy } from "../data";
import { Stage } from "../three/common";
import { Coins, Cup, Lens, PinCity } from "../three/CaseObjects";
import { IconArrow, Reveal, SectionHead, Tilt, useHoverRef } from "./ui";

const SCENES = { pin: PinCity, cup: Cup, lens: Lens, coins: Coins } as const;

function CaseCard({ c, i, total }: { c: CaseStudy; i: number; total: number }) {
  const h = useHoverRef();
  const vis = useRef(true);
  const Obj = SCENES[c.scene];
  return (
    <Reveal delay={(i % 2) * 120} className="case-in">
      <Tilt max={5} scale={1.01} onHover={h.set} className="card3d-cream h-full">
        <article className="relative flex h-full flex-col [transform-style:preserve-3d]">
          <div className="relative">
            <Stage visRef={vis} cam={[0, 0, 6]} fov={38} className="h-56 w-full sm:h-64">
              <Obj hover={h.ref} visible={vis} />
            </Stage>
            <div className="absolute left-6 top-5 text-[0.68rem] font-semibold uppercase tracking-[0.25em] text-[#8c6116] [transform:translateZ(40px)]">
              Case {String(i + 1).padStart(2, "0")} <span className="text-[#586477]">/ {String(total).padStart(2, "0")}</span>
            </div>
            <span className="absolute right-5 top-4 rounded-full border border-[#0e6f68]/35 bg-[#0e6f68]/10 px-3 py-1 text-[0.66rem] font-semibold uppercase tracking-[0.12em] text-[#0e6f68] [transform:translateZ(50px)]">
              {c.status}
            </span>
          </div>

          <div className="flex flex-1 flex-col border-t border-[#8c6116]/15 px-6 pb-7 pt-5 sm:px-8">
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-[#586477]">{c.kind}</p>
            <h3 className="mt-2 font-display text-[1.9rem] leading-[1.1] tracking-tight text-[#162133] [transform:translateZ(30px)]">{c.title}</h3>
            {c.achievement && (
              <p className="mt-3 inline-flex w-fit items-center gap-2 rounded-[0.4rem] border border-[#8c6116]/30 bg-[#fff9e6]/80 px-3 py-1 text-[0.72rem] font-semibold text-[#7a520e]">
                <span aria-hidden="true">★</span>
                {c.achievement}
              </p>
            )}

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <h4 className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-[#8c6116]">Problem</h4>
                <p className="mt-2 text-[0.92rem] leading-relaxed text-[#344257]">{c.problem}</p>
                {c.users && (
                  <>
                    <h4 className="mt-4 text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-[#8c6116]">Users</h4>
                    <p className="mt-2 text-[0.92rem] leading-relaxed text-[#344257]">{c.users}</p>
                  </>
                )}
              </div>
              <div>
                <h4 className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-[#8c6116]">{c.didLabel}</h4>
                <p className="mt-2 text-[0.92rem] leading-relaxed text-[#344257]">{c.did}</p>
              </div>
            </div>

            <div className="mt-auto pt-7">
              <div className="flex flex-wrap gap-2">
                {c.tags.map((t) => (
                  <span key={t} className="rounded-full border border-[#162133]/16 bg-[#fffcf0]/75 px-3 py-1 text-xs font-medium text-[#223047]">
                    {t}
                  </span>
                ))}
              </div>
              {c.link && (
                <a href={c.link} target="_blank" rel="noopener noreferrer" className="btn btn-cream-primary mt-6 !py-3">
                  View Live Site <IconArrow />
                </a>
              )}
            </div>
          </div>
        </article>
      </Tilt>
    </Reveal>
  );
}

export default function Cases() {
  const [f, setF] = useState("all");
  const list = CASES.filter((c) => f === "all" || c.cat.includes(f));
  return (
    <section id="cases" className="theme-cream section overflow-x-clip !pb-36 lg:!pb-44">
      <div className="cream-bg cream-bg-deep cream-edge-bottom" aria-hidden="true">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#8c6116]/22 to-transparent" />
      </div>
      <div className="wrap relative z-[2]">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHead label="Featured Case Studies">
            Selected <em>work</em>
          </SectionHead>
          <Reveal delay={150}>
            <div role="tablist" aria-label="Filter case studies" className="inline-flex max-w-full flex-wrap justify-center rounded-full border border-[#162133]/16 bg-[#fffcf0]/75 p-1.5 backdrop-blur-md">
              {CASE_FILTERS.map((x) => (
                <button
                  key={x.id}
                  role="tab"
                  aria-selected={f === x.id}
                  onClick={() => setF(x.id)}
                  className={`rounded-full px-3.5 py-2 text-xs font-medium transition-all duration-300 sm:px-5 sm:text-sm ${
                    f === x.id ? "bg-[#162133] text-[#f8f1d4] shadow-[0_8px_20px_-8px_rgba(22,33,51,.55)]" : "text-[#344257] hover:text-[#162133]"
                  }`}
                >
                  {x.label}
                </button>
              ))}
            </div>
          </Reveal>
        </div>

        <div key={f} className="mt-14 grid gap-7 lg:grid-cols-2 [perspective:1600px]">
          {list.map((c) => (
            <CaseCard key={c.title} c={c} i={CASES.indexOf(c)} total={CASES.length} />
          ))}
        </div>
      </div>
    </section>
  );
}
