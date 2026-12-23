import { useEffect, useRef } from "react";
import aboutImg from "../assets/about.jpg";
import { Reveal, SectionHead, Tilt } from "./ui";

export function Marquee() {
  const wrapRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([e]) => {
        el.classList.toggle("marquee-paused", !e.isIntersecting);
      },
      { rootMargin: "120px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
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
    <div ref={wrapRef} className="relative z-[2] -my-4 h-40 overflow-hidden [perspective:1000px] md:h-48" aria-hidden>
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
    <section id="about" className="theme-cream section overflow-x-clip !pt-32 lg:!pt-40">
      <div className="cream-bg cream-edge-top" aria-hidden="true" />
      <div className="wrap relative z-[2] grid items-center gap-16 lg:grid-cols-[1.15fr_0.85fr] lg:gap-24">
        <div>
          <SectionHead label="About">
            Many businesses don&apos;t have a technology problem first. They have a <em>process</em> problem.
          </SectionHead>
          <div className="mt-10 space-y-6">
            {[
              "I'm an operations professional based in Guwahati with a BCA in AI & Machine Learning (9.04 CGPA) and currently pursuing an MBA. My focus sits at the intersection of business operations, supply chain coordination, process improvement and practical technology.",
              "Across roles in commercial equipment sales, lab operations, recruitment and web systems, I work hands-on with purchase orders, quotations and billing, price negotiation, dispatch and driver coordination, inventory tracking and CRM leads from IndiaMART and Justdial.",
              "Seeing where routine work slows down taught me to simplify before scaling—whether tightening records and handoffs, or building lightweight tools like a web-based quotation tool that cuts manual preparation time.",
            ].map((t, i) => (
              <Reveal key={i} delay={i * 90}>
                <p className="lead">{t}</p>
              </Reveal>
            ))}
            <Reveal delay={270}>
              <dl className="grid grid-cols-3 gap-2 border-y border-[#162133]/12 py-5 sm:gap-4">
                {[
                  { k: "9.04", v: "BCA CGPA · AI & ML" },
                  { k: "MBA", v: "Pursuing · SMU" },
                  { k: "Ops", v: "Sales, CRM & Dispatch" },
                ].map((stat) => (
                  <div key={stat.v} className="min-w-0">
                    <dt className="font-display text-xl text-[#162133] sm:text-[1.7rem]">{stat.k}</dt>
                    <dd className="mt-0.5 text-[0.62rem] font-medium uppercase tracking-[0.1em] text-[#586477] sm:text-[0.68rem] sm:tracking-[0.14em]">{stat.v}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
            <Reveal delay={330}>
              <p className="border-l-2 border-[#8c6116] pl-6 font-display text-2xl italic leading-snug text-[#162133] md:text-[1.7rem]">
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
                <div className="absolute inset-[-4%] [transform-style:preserve-3d] [transform:translateZ(-30px)] sm:inset-[-14%]">
                  <div className="absolute inset-0 rounded-full border border-dashed border-[#8c6116]/45 [animation:ringSpin_28s_linear_infinite]" />
                </div>
                {/* back plate */}
                <div className="absolute inset-0 translate-x-2.5 translate-y-2.5 rounded-[0.9rem] border border-[#8c6116]/35 bg-gradient-to-br from-[#d6a553]/30 to-[#162133]/8 sm:translate-x-5 sm:translate-y-5 [transform:translateZ(-50px)]" />
                {/* photo */}
                <div className="absolute inset-0 overflow-hidden rounded-[0.9rem] border border-[#162133]/18 shadow-[0_42px_68px_-28px_rgba(22,33,51,0.42)] [transform:translateZ(0)]">
                  <img src={aboutImg} alt="Chiran Nath" className="h-full w-full object-cover" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#060b16]/80 via-[#060b16]/12 to-transparent" />
                </div>
                {/* floating chips */}
                <div className="glass-cream absolute left-2.5 top-4 max-w-[calc(100%-1.25rem)] px-3.5 py-2.5 text-[0.7rem] text-[#324055] sm:-left-8 sm:top-10 sm:whitespace-nowrap sm:px-4 sm:py-3 sm:text-xs [transform:translateZ(90px)]">
                  <b className="block font-display text-base text-[#8c6116] sm:text-lg">BCA · AI &amp; ML</b>
                  Assam Down Town University
                </div>
                <div className="glass-cream absolute bottom-24 right-2.5 px-3.5 py-2.5 text-[0.7rem] text-[#324055] sm:-right-6 sm:px-4 sm:py-3 sm:text-xs [transform:translateZ(120px)]">
                  <b className="block font-display text-xl text-[#162133] sm:text-2xl">9.04</b>
                  CGPA
                </div>
                <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between text-ivory [transform:translateZ(60px)]">
                  <div>
                    <p className="font-display text-2xl">Chiran Nath</p>
                    <p className="text-xs uppercase tracking-[0.2em] text-ivory/80">Sixmile, Guwahati</p>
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
