import { useState } from "react";
import { CASES, CASE_FILTERS, type CaseStudy } from "../data";
import { Stage } from "../three/common";
import { Coins, Cup, Lens, PinCity } from "../three/CaseObjects";
import { IconArrow, Reveal, SectionHead, Tilt, useHoverRef } from "./ui";

const SCENES = { pin: PinCity, cup: Cup, lens: Lens, coins: Coins } as const;

function CaseCard({ c, i, total }: { c: CaseStudy; i: number; total: number }) {
  const h = useHoverRef();
  const Obj = SCENES[c.scene];
  return (
    <Reveal delay={(i % 2) * 120} className="case-in">
      <Tilt max={5} scale={1.01} onHover={h.set} className="card3d h-full">
        <article className="relative flex h-full flex-col [transform-style:preserve-3d]">
          <div className="relative">
            <Stage cam={[0, 0, 6]} fov={38} className="h-56 w-full sm:h-64">
              <Obj hover={h.ref} />
            </Stage>
            <div className="absolute left-6 top-5 text-[0.68rem] font-semibold uppercase tracking-[0.25em] text-gold [transform:translateZ(40px)]">
              Case {String(i + 1).padStart(2, "0")} <span className="text-mute">/ {String(total).padStart(2, "0")}</span>
            </div>
            <span className="absolute right-5 top-4 rounded-full border border-teal/40 bg-teal/10 px-3 py-1 text-[0.66rem] font-medium uppercase tracking-[0.12em] text-teal [transform:translateZ(50px)]">
              {c.status}
            </span>
          </div>

          <div className="flex flex-1 flex-col px-6 pb-7 pt-2 sm:px-8">
            <p className="text-[0.72rem] font-medium uppercase tracking-[0.16em] text-mute">{c.kind}</p>
            <h3 className="mt-2 font-display text-[1.9rem] leading-[1.1] tracking-tight [transform:translateZ(30px)]">{c.title}</h3>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <h4 className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-gold">Problem</h4>
                <p className="mt-2 text-[0.92rem] leading-relaxed text-[#b4bfd3]">{c.problem}</p>
                {c.users && (
                  <>
                    <h4 className="mt-4 text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-gold">Users</h4>
                    <p className="mt-2 text-[0.92rem] leading-relaxed text-[#b4bfd3]">{c.users}</p>
                  </>
                )}
              </div>
              <div>
                <h4 className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-gold">{c.didLabel}</h4>
                <p className="mt-2 text-[0.92rem] leading-relaxed text-[#b4bfd3]">{c.did}</p>
              </div>
            </div>

            <div className="mt-auto pt-7">
              <div className="flex flex-wrap gap-2">
                {c.tags.map((t) => (
                  <span key={t} className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-xs text-ivory/85">
                    {t}
                  </span>
                ))}
              </div>
              {c.link && (
                <a href={c.link} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-6 !py-3">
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
    <section id="cases" className="section">
      <div className="wrap">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHead label="Featured Case Studies">
            Selected <em>work</em>
          </SectionHead>
          <Reveal delay={150}>
            <div role="tablist" aria-label="Filter case studies" className="inline-flex rounded-full border border-white/12 bg-white/[0.04] p-1.5 backdrop-blur-md">
              {CASE_FILTERS.map((x) => (
                <button
                  key={x.id}
                  role="tab"
                  aria-selected={f === x.id}
                  onClick={() => setF(x.id)}
                  className={`rounded-full px-5 py-2 text-sm font-medium transition-all duration-300 ${
                    f === x.id ? "bg-gold text-[#1a1204] shadow-[0_8px_24px_-8px_rgba(214,165,83,.8)]" : "text-ivory/70 hover:text-ivory"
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
