import { useRef } from "react";
import { EXPERIENCE, CASES, LINKS } from "../data";
import { hero } from "../lib/store";
import { scrollToId } from "../lib/input";
import { Stage } from "../three/common";
import HeroScene from "../three/HeroScene";
import { IconArrow, IconInstagram, IconLinkedin, IconMail, IconWhatsapp } from "./ui";

const HEADLINE: { w: string; em?: boolean }[] = [{ w: "I" }, { w: "improve" }, { w: "how" }, { w: "businesses", em: true }, { w: "work." }];

export default function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const vis = useRef(true);
  const socials = [
    { href: LINKS.instagram, label: "Instagram", icon: <IconInstagram /> },
    { href: LINKS.linkedin, label: "LinkedIn", icon: <IconLinkedin /> },
    { href: LINKS.email, label: "Email", icon: <IconMail /> },
    { href: LINKS.whatsapp, label: "WhatsApp", icon: <IconWhatsapp /> },
  ];
  const stats = [
    { k: "9.04", v: "CGPA · BCA AI & ML" },
    { k: String(EXPERIENCE.length), v: "Roles & internships" },
    { k: String(CASES.length), v: "Case studies" },
  ];

  return (
    <section id="hero" className="relative min-h-screen overflow-hidden">
      {/* the 3D stage: full-bleed on desktop, below the copy on mobile */}
      <Stage domRef={ref} visRef={vis} cam={[0, 0, 10]} fov={40} className="absolute inset-x-0 bottom-0 z-0 h-[400px] sm:h-[470px] lg:inset-0 lg:h-auto">
        <HeroScene track={ref} visible={vis} />
      </Stage>

      <div className="wrap relative z-10 flex min-h-screen flex-col justify-center pb-[410px] pt-28 sm:pb-[480px] sm:pt-32 lg:pb-16">
        <div className="max-w-[40rem] [perspective:1200px]">
          <p className="hfade lbl" style={{ ["--d" as string]: "100ms" }}>
            Business Operations · Process Improvement · AI &amp; Automation
          </p>
          <h1
            className="mt-7 font-display text-[clamp(2.35rem,7vw,5.9rem)] font-medium leading-[0.98] tracking-[-0.03em]"
            style={{ fontVariationSettings: '"opsz" 144' }}
          >
            {HEADLINE.map((h, i) => (
              <span key={i} className="hword mr-[0.22em]" style={{ ["--i" as string]: i }}>
                {h.em ? <em className="gold-text pr-1 font-normal italic">{h.w}</em> : h.w}
              </span>
            ))}
          </h1>
          <p className="hfade lead mt-8 max-w-xl" style={{ ["--d" as string]: "800ms" }}>
            I combine a technology background with hands-on business experience to understand how work actually flows, identify operational
            friction, and use technology, data, AI and automation where they genuinely improve the process.
          </p>
          <div className="hfade mt-10 flex flex-wrap items-center gap-4" style={{ ["--d" as string]: "950ms" }}>
            <a
              href="#cases"
              onClick={(e) => {
                e.preventDefault();
                scrollToId("cases");
              }}
              className="btn btn-primary"
            >
              View My Work <IconArrow />
            </a>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                scrollToId("contact");
              }}
              className="btn btn-ghost"
            >
              Let&apos;s Connect
            </a>
          </div>
          <div className="hfade mt-9 flex items-center gap-3" style={{ ["--d" as string]: "1100ms" }}>
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target={s.href.startsWith("http") ? "_blank" : undefined}
                rel="noopener noreferrer"
                aria-label={s.label}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-ivory/80 transition-all duration-300 hover:-translate-y-1 hover:border-gold hover:bg-gold/15 hover:text-gold"
              >
                {s.icon}
              </a>
            ))}
          </div>
        </div>

        <dl className="hfade mt-12 grid max-w-xl grid-cols-3 gap-2.5 sm:gap-4 lg:mt-16" style={{ ["--d" as string]: "1250ms" }}>
          {stats.map((s) => (
            <div key={s.v} className="min-w-0 border-l border-gold/40 pl-3 sm:pl-4">
              <dt className="font-display text-2xl text-ivory sm:text-3xl">{s.k}</dt>
              <dd className="mt-1 text-[0.64rem] uppercase leading-snug tracking-[0.1em] text-mute sm:text-[0.7rem] sm:tracking-[0.14em]">{s.v}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* interaction hint */}
      <button
        onClick={() => (hero.scrambleAt = performance.now())}
        className="hfade group absolute bottom-6 right-5 z-10 hidden items-center gap-3 rounded-full border border-white/15 bg-[#0a1424]/70 py-2 pl-2 pr-5 text-left text-xs backdrop-blur-md transition hover:border-gold lg:flex xl:right-20"
        style={{ ["--d" as string]: "1500ms" }}
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gold/15 text-gold transition-transform duration-500 group-hover:rotate-180">↻</span>
        <span>
          <b className="block font-semibold text-ivory">Scramble the process</b>
          <span className="text-mute">Chaos → order, on demand</span>
        </span>
      </button>
      <button
        onClick={() => (hero.scrambleAt = performance.now())}
        className="hfade absolute bottom-4 right-4 z-10 flex items-center gap-2 rounded-full border border-white/15 bg-[#0a1424]/70 px-4 py-2 text-xs backdrop-blur-md lg:hidden"
        style={{ ["--d" as string]: "1500ms" }}
      >
        <span className="text-gold">↻</span> Scramble
      </button>

      <div className="hfade absolute bottom-7 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 text-[0.62rem] uppercase tracking-[0.3em] text-mute lg:flex" style={{ ["--d" as string]: "1600ms" }}>
        <div className="scroll-cue" />
        Scroll
      </div>
    </section>
  );
}
