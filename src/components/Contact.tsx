import { useRef } from "react";
import { ARCHIVE, LINKS } from "../data";
import { Stage } from "../three/common";
import Globe from "../three/Globe";
import { IconArrow, IconDownload, IconGithub, IconLinkedin, IconMail, Reveal, SectionHead, Tilt, useDragRotate } from "./ui";
import { scrollToId } from "../lib/input";

/* ------------------------------ Archive (flip cards) ------------------------------ */

function Glyph({ k }: { k: string }) {
  const c = { fill: "none", stroke: "url(#g)", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <svg viewBox="0 0 64 64" className="h-16 w-16 drop-shadow-[0_8px_16px_rgba(214,165,83,.35)]">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6dca0" />
          <stop offset="1" stopColor="#b8863f" />
        </linearGradient>
      </defs>
      {k === "ui" && (
        <g {...c}>
          <rect x="18" y="8" width="28" height="48" rx="6" />
          <path d="M26 16h12M24 26h16M24 33h16M24 40h10" />
        </g>
      )}
      {k === "light" && (
        <g {...c}>
          <rect x="22" y="6" width="20" height="52" rx="8" />
          <circle cx="32" cy="17" r="4" />
          <circle cx="32" cy="32" r="4" />
          <circle cx="32" cy="47" r="4" />
        </g>
      )}
      {k === "game" && (
        <g {...c}>
          <rect x="8" y="8" width="48" height="48" rx="6" />
          <path d="M24 8v48M40 8v48M8 24h48M8 40h48" />
          <circle cx="32" cy="32" r="5" />
        </g>
      )}
      {k === "logo" && (
        <g {...c}>
          <path d="M32 6l22 13v26L32 58 10 45V19z" />
          <path d="M20 40l12-18 12 18z" />
        </g>
      )}
      {k === "poster" && (
        <g {...c}>
          <rect x="12" y="6" width="40" height="52" rx="4" />
          <path d="M12 42l12-12 10 10 8-8 10 10" />
          <circle cx="40" cy="20" r="4" />
        </g>
      )}
      {k === "video" && (
        <g {...c}>
          <rect x="6" y="14" width="52" height="36" rx="6" />
          <path d="M27 24l14 8-14 8z" />
        </g>
      )}
      {k === "music" && (
        <g {...c}>
          <path d="M24 46V14l26-6v32" />
          <circle cx="18" cy="46" r="6" />
          <circle cx="44" cy="40" r="6" />
        </g>
      )}
      {k === "figma" && (
        <g {...c}>
          <rect x="18" y="6" width="14" height="14" rx="7" />
          <rect x="32" y="6" width="14" height="14" rx="7" />
          <rect x="18" y="20" width="14" height="14" rx="7" />
          <circle cx="39" cy="27" r="7" />
          <rect x="18" y="34" width="14" height="14" rx="7" />
        </g>
      )}
    </svg>
  );
}

export function Archive() {
  return (
    <section id="archive" className="section relative z-[2] overflow-x-clip">
      <div className="wrap">
        <SectionHead label="Creative Archive" sub="Selected visual, design and editing work from earlier projects and internships. Hover a card — links will appear once they're connected.">
          The <em>side projects</em> drawer
        </SectionHead>
        <div className="mt-14 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          {ARCHIVE.map((a, i) => (
            <Reveal key={a.title} delay={(i % 4) * 90}>
              <Tilt max={6} scale={1.02}>
                <a
                  href="#"
                  onClick={(e) => e.preventDefault()}
                  className="flip block h-52 sm:h-60"
                  aria-label={`${a.title} — ${a.sub} (link coming soon)`}
                >
                  <div className="flip-inner">
                    <div className="flip-face glass flex flex-col items-center justify-center gap-3 p-3.5 text-center sm:gap-4 sm:p-5">
                      <Glyph k={a.glyph} />
                      <div className="min-w-0">
                        <b className="block font-display text-[0.98rem] leading-tight sm:text-lg">{a.title}</b>
                        <span className="mt-1 block text-[0.7rem] text-mute sm:text-xs">{a.sub}</span>
                      </div>
                      <span className="absolute left-3.5 top-2.5 text-[0.62rem] font-semibold tracking-[0.2em] text-gold/70 sm:left-4 sm:top-3 sm:text-[0.65rem]">{String(i + 1).padStart(2, "0")}</span>
                    </div>
                    <div className="flip-face flip-back flex flex-col items-center justify-center gap-3 border border-gold/50 bg-gradient-to-br from-[#2a1f0c] via-[#1a1608] to-[#0d1424] p-5 text-center">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/60 text-gold">
                        <IconArrow />
                      </span>
                      <b className="font-display text-lg text-gold">Link coming soon</b>
                      <span className="text-xs text-ivory/60">{a.title}</span>
                    </div>
                  </div>
                </a>
              </Tilt>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ Contact + globe ------------------------------ */

export function Contact() {
  const ref = useRef<HTMLDivElement>(null);
  const vis = useRef(true);
  const { drag, bind, grabbing } = useDragRotate();
  const links = [
    { href: LINKS.linkedin, label: "Connect on LinkedIn", icon: <IconLinkedin />, ext: true },
    { href: LINKS.github, label: "View GitHub", icon: <IconGithub />, ext: true },
    { href: LINKS.email, label: "Email Me", icon: <IconMail />, ext: false },
    { href: LINKS.resume, label: "Download Resume", icon: <IconDownload />, ext: true },
  ];
  return (
    <section id="contact" className="section overflow-x-clip">
      <div className="wrap relative z-[2]">
        <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="min-w-0">
            <SectionHead label="Contact">
              Let&apos;s improve how <em>work flows</em>
            </SectionHead>
            <Reveal delay={150}>
              <p className="lead mt-6 max-w-lg">
                I&apos;m interested in opportunities involving business operations, process improvement, AI-enabled workflows and technology-driven
                problem solving.
              </p>
            </Reveal>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {links.map((l, i) => (
                <Reveal key={l.label} delay={200 + i * 70}>
                  <a
                    href={l.href}
                    target={l.ext ? "_blank" : undefined}
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-3 rounded-[0.65rem] border border-white/12 bg-white/[0.04] px-5 py-4 text-sm font-medium transition-all duration-300 hover:-translate-y-1 hover:border-gold hover:bg-gold/10"
                  >
                    <span className="flex items-center gap-3 text-gold">
                      {l.icon}
                      <span className="text-ivory">{l.label}</span>
                    </span>
                    <IconArrow className="text-ivory/50 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-gold" />
                  </a>
                </Reveal>
              ))}
            </div>

            <Reveal delay={300}>
              <form action={LINKS.form} method="POST" className="glass mt-8 space-y-5 p-6 sm:p-8">
                <input type="hidden" name="_subject" value="New message from your portfolio" />
                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="block min-w-0 text-xs font-semibold uppercase tracking-[0.18em] text-mute">
                    Name
                    <input name="name" required autoComplete="name" className="field mt-2 text-base font-normal normal-case tracking-normal" />
                  </label>
                  <label className="block min-w-0 text-xs font-semibold uppercase tracking-[0.18em] text-mute">
                    Email
                    <input name="email" type="email" required autoComplete="email" className="field mt-2 text-base font-normal normal-case tracking-normal" />
                  </label>
                </div>
                <label className="block text-xs font-semibold uppercase tracking-[0.18em] text-mute">
                  Message
                  <textarea name="message" required rows={4} className="field mt-2 resize-none text-base font-normal normal-case tracking-normal" />
                </label>
                <button type="submit" className="btn btn-primary">
                  Send Message <IconArrow />
                </button>
              </form>
            </Reveal>
          </div>

          {/* the globe */}
          <Reveal dir="right" className="lg:sticky lg:top-24">
            <div className="relative">
              <div
                {...bind}
                className={`relative h-[350px] touch-pan-y select-none sm:h-[520px] lg:h-[560px] ${grabbing ? "cursor-grabbing" : "cursor-grab"}`}
                aria-label="Interactive 3D globe centred on Guwahati, India"
              >
                <Stage domRef={ref} visRef={vis} cam={[0, 0, 8.6]} fov={40} className="absolute inset-0">
                  <Globe track={ref} drag={drag} visible={vis} />
                </Stage>
              </div>
              <div className="glass mx-auto -mt-6 flex max-w-sm items-center gap-4 px-5 py-4">
                <span className="dot-pulse h-2.5 w-2.5 shrink-0 rounded-full bg-gold text-gold" />
                <div className="text-sm">
                  <b className="block font-display text-lg">{LINKS.location}</b>
                  <span className="text-xs uppercase tracking-[0.15em] text-mute">
                    <a href={LINKS.phone} className="transition hover:text-gold">{LINKS.phoneDisplay}</a> · Open to connect
                  </span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/10 bg-[#050912]/80 backdrop-blur-md">
      <div className="wrap flex flex-col items-center justify-between gap-4 py-8 text-sm text-mute sm:flex-row">
        <span>©2026 Chiran Nath</span>
        <button onClick={() => scrollToId("hero")} className="group inline-flex items-center gap-2 transition hover:text-gold">
          Back to top <span className="transition-transform group-hover:-translate-y-1">↑</span>
        </button>
        <span>{LINKS.location}</span>
      </div>
    </footer>
  );
}
