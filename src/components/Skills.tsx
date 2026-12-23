import { useRef, useState } from "react";
import { SKILLS } from "../data";
import { Stage } from "../three/common";
import SkillSphere from "../three/SkillSphere";
import { Reveal, SectionHead, useDragRotate } from "./ui";

export default function Skills() {
  const ref = useRef<HTMLDivElement>(null);
  const vis = useRef(true);
  const { drag, bind, grabbing } = useDragRotate();
  const activeCat = useRef(-1);
  const [hov, setHov] = useState(-1);
  const [pin, setPin] = useState(-1);
  const cur = hov >= 0 ? hov : pin;
  activeCat.current = cur;

  return (
    <section id="skills" className="section overflow-x-clip">
      <div className="wrap relative z-[2]">
        <SectionHead label="Skills" sub="A living sphere of everything I bring to a team. Drag it, then hover a category to light up its skills.">
          What I can bring to a <em>team</em>
        </SectionHead>

        <div className="mt-12 grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <Reveal>
            <div
              {...bind}
              className={`relative h-[360px] touch-pan-y select-none sm:h-[520px] lg:h-[560px] ${grabbing ? "cursor-grabbing" : "cursor-grab"}`}
              aria-label="Interactive 3D skill sphere"
            >
              <Stage domRef={ref} visRef={vis} cam={[0, 0, 8.2]} fov={40} className="absolute inset-0">
                <SkillSphere track={ref} drag={drag} activeCat={activeCat} visible={vis} />
              </Stage>
              <div className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 text-[0.65rem] uppercase tracking-[0.3em] text-mute">⟲ Drag to spin</div>
            </div>
          </Reveal>

          <div className="grid gap-3.5 sm:grid-cols-2">
            {SKILLS.map((c, i) => {
              const on = cur === i;
              return (
                <Reveal key={c.name} delay={i * 70}>
                  <button
                    onPointerEnter={() => setHov(i)}
                    onPointerLeave={() => setHov(-1)}
                    onFocus={() => setHov(i)}
                    onBlur={() => setHov(-1)}
                    onClick={() => setPin(pin === i ? -1 : i)}
                    aria-pressed={pin === i}
                    className={`glass h-full w-full p-5 text-left transition-all duration-500 ${on ? "-translate-y-1 !border-white/30" : cur >= 0 ? "opacity-55" : ""}`}
                    style={{ boxShadow: on ? `0 25px 50px -25px ${c.color}99, inset 0 1px 0 rgba(255,255,255,.14)` : undefined }}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: c.color, boxShadow: `0 0 14px ${c.color}` }} />
                      <h4 className="text-[0.95rem] font-semibold tracking-tight">{c.name}</h4>
                    </div>
                    <ul className="mt-4 flex flex-wrap gap-1.5">
                      {c.items.map((s) => (
                        <li key={s} className="rounded-full border px-2.5 py-1 text-[0.72rem] text-ivory/85" style={{ borderColor: `${c.color}55`, background: on ? `${c.color}1f` : "transparent" }}>
                          {s}
                        </li>
                      ))}
                    </ul>
                  </button>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
