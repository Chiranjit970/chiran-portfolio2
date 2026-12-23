import aboutImg from "../assets/about.jpg";
import { Reveal, SectionHead, Tilt } from "./ui";

export function Marquee() {
  const words = ["Business Operations", "Process Improvement", "AI & Automation", "Digital Systems", "Workflow Design", "Data & Reporting"];
  const row = (
    <div className="flex shrink-0 items-center">
      {words.map((w, i) => (
        <span key={i} className="flex items-center whitespace-nowrap px-7 font-display text-2xl italic tracking-tight md:text-3xl">
          {w}
          <span className="ml-14 text-lg not-italic opacity-70">✦</span>
        </span>
      ))}
    </div>
  );
  return (
    <div className="relative z-10 -my-4 h-40 overflow-hidden [perspective:1000px] md:h-48" aria-hidden>
      <div className="absolute inset-x-[-5%] top-1/2 -translate-y-1/2 rotate-[-2.2deg] bg-gradient-to-r from-gold-deep via-[#e7bd72] to-gold-deep py-4 text-[#1a1204] shadow-[0_20px_60px_-20px_rgba(214,165,83,.6)]">
        <div className="marquee">
          {row}
          {row}
          {row}
          {row}
        </div>
      </div>
      <div className="absolute inset-x-[-5%] top-1/2 -translate-y-1/2 rotate-[1.8deg] border-y border-white/10 bg-[#0b1527]/90 py-3 text-ivory/60 opacity-90 [transform-origin:center] -z-0" style={{ zIndex: -1 }}>
        <div className="marquee rev">
          {row}
          {row}
          {row}
          {row}
        </div>
      </div>
    </div>
  );
}

export default function About() {
  return (
    <section id="about" className="section">
      <div className="wrap grid items-center gap-16 lg:grid-cols-[1.15fr_0.85fr] lg:gap-24">
        <div>
          <SectionHead label="About">
            Many businesses don&apos;t have a technology problem first. They have a <em>process</em> problem.
          </SectionHead>
          <div className="mt-10 space-y-6">
            {[
              "I work at the intersection of business operations, process improvement and technology. My background is a BCA in AI & Machine Learning, but my interest has moved beyond building technology for its own sake.",
              "Working across recruitment, web operations, client coordination, content systems and business support showed me something more interesting: many operational problems are caused by unclear processes, fragmented information and unnecessary manual work.",
              "Today I'm focused on understanding how work actually flows inside businesses, finding where processes break down, and using data, AI and technology where they genuinely improve the workflow.",
            ].map((t, i) => (
              <Reveal key={i} delay={i * 90}>
                <p className="lead">{t}</p>
              </Reveal>
            ))}
            <Reveal delay={300}>
              <p className="border-l-2 border-gold pl-6 font-display text-2xl italic leading-snug text-ivory md:text-[1.7rem]">
                Technology is the tool. <span className="gold-text">Better operations are the outcome.</span>
              </p>
            </Reveal>
          </div>
        </div>

        {/* layered 3D portrait */}
        <Reveal dir="right" className="mx-auto w-full max-w-[26rem]">
          <div className="relative [perspective:1400px]">
            <Tilt max={12} scale={1.02} className="relative">
              <div className="relative aspect-[4/5] [transform-style:preserve-3d]">
                {/* orbit ring */}
                <div className="absolute inset-[-14%] [transform-style:preserve-3d] [transform:translateZ(-30px)]">
                  <div className="absolute inset-0 rounded-full border border-dashed border-gold/40 [animation:ringSpin_28s_linear_infinite]" />
                </div>
                {/* back plate */}
                <div className="absolute inset-0 translate-x-5 translate-y-5 rounded-[2rem] border border-gold/40 bg-gradient-to-br from-gold/20 to-transparent [transform:translateZ(-60px)_translate(20px,20px)]" />
                {/* photo */}
                <div className="absolute inset-0 overflow-hidden rounded-[2rem] border border-white/15 shadow-[0_50px_80px_-30px_rgba(0,0,0,.9)] [transform:translateZ(0)]">
                  <img src={aboutImg} alt="Chiran Nath" className="h-full w-full object-cover" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#060b16]/70 via-transparent to-transparent" />
                </div>
                {/* floating chips */}
                <div className="glass absolute -left-8 top-10 whitespace-nowrap px-4 py-3 text-xs [transform:translateZ(90px)]">
                  <b className="block font-display text-lg text-gold">BCA · AI &amp; ML</b>
                  Assam Down Town University
                </div>
                <div className="glass absolute -right-6 bottom-24 px-4 py-3 text-xs [transform:translateZ(120px)]">
                  <b className="block font-display text-2xl text-gold">9.04</b>
                  GPA
                </div>
                <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between [transform:translateZ(60px)]">
                  <div>
                    <p className="font-display text-2xl">Chiran Nath</p>
                    <p className="text-xs uppercase tracking-[0.2em] text-ivory/70">Guwahati, Assam</p>
                  </div>
                  <span className="dot-pulse h-2.5 w-2.5 rounded-full bg-teal text-teal" />
                </div>
              </div>
            </Tilt>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
