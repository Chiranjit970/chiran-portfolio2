import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as RPE, type ReactNode } from "react";

/* ------------------------------ Reveal ------------------------------ */

export function Reveal({
  children,
  delay = 0,
  className = "",
  dir = "up",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  dir?: "up" | "left" | "right";
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add("in");
          io.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -5% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className={`reveal ${dir === "left" ? "reveal-left" : dir === "right" ? "reveal-right" : ""} ${className}`}
      style={{ "--d": `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  );
}

/* ------------------------------ Tilt ------------------------------ */

export function Tilt({
  children,
  className = "",
  max = 9,
  scale = 1.015,
  onHover,
  style,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
  scale?: number;
  onHover?: (h: boolean) => void;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const rafRef = useRef(0);
  const ptrRef = useRef({ x: 0, y: 0 });

  useEffect(() => () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  }, []);

  const enter = (e: RPE<HTMLDivElement>) => {
    if (e.pointerType !== "touch" && ref.current) {
      rectRef.current = ref.current.getBoundingClientRect();
    }
    onHover?.(true);
  };
  const move = (e: RPE<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    ptrRef.current.x = e.clientX;
    ptrRef.current.y = e.clientY;
    if (rafRef.current) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      const el = ref.current;
      if (!el) return;
      const r = rectRef.current ?? (rectRef.current = el.getBoundingClientRect());
      const px = (ptrRef.current.x - r.left) / Math.max(1, r.width);
      const py = (ptrRef.current.y - r.top) / Math.max(1, r.height);
      el.style.transform = `perspective(1100px) rotateX(${(0.5 - py) * max * 2}deg) rotateY(${(px - 0.5) * max * 2}deg) scale3d(${scale},${scale},${scale})`;
      el.style.setProperty("--gx", `${px * 100}%`);
      el.style.setProperty("--gy", `${py * 100}%`);
      el.classList.add("is-active");
    });
  };
  const leave = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    rectRef.current = null;
    const el = ref.current;
    if (el) {
      el.style.transform = "";
      el.classList.remove("is-active");
    }
    onHover?.(false);
  };
  return (
    <div
      ref={ref}
      className={`tilt ${className}`}
      style={style}
      onPointerMove={move}
      onPointerEnter={enter}
      onPointerLeave={leave}
    >
      {children}
      <div className="glare" />
    </div>
  );
}

/** Mutable hover flag for feeding WebGL scenes without re-rendering React. */
export function useHoverRef() {
  const ref = useRef(false);
  const [hovered, setHovered] = useState(false);
  const set = (h: boolean) => {
    ref.current = h;
    setHovered(h);
  };
  return { ref, hovered, set };
}

/* ------------------------------ Section head ------------------------------ */

export function SectionHead({ label, children, sub, className = "" }: { label: string; children: ReactNode; sub?: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <Reveal>
        <p className="lbl">{label}</p>
      </Reveal>
      <Reveal delay={90}>
        <h2 className="h2 mt-5 max-w-4xl">{children}</h2>
      </Reveal>
      {sub && (
        <Reveal delay={180}>
          <p className="lead mt-6 max-w-2xl">{sub}</p>
        </Reveal>
      )}
    </div>
  );
}

/* ------------------------------ Icons ------------------------------ */

const base = { fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export const IconInstagram = () => (
  <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" {...base}>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4.2" />
    <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
  </svg>
);
export const IconLinkedin = () => (
  <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" {...base}>
    <rect x="3" y="3" width="18" height="18" rx="3" />
    <line x1="7.5" y1="10" x2="7.5" y2="17" />
    <circle cx="7.5" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
    <path d="M11.5 17v-4.2c0-1.7 1-2.6 2.4-2.6 1.4 0 2.1 1 2.1 2.6V17" />
  </svg>
);
export const IconMail = () => (
  <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" {...base}>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="M4 6.5l8 6.2 8-6.2" />
  </svg>
);
export const IconWhatsapp = () => (
  <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" {...base}>
    <path d="M3.5 20.5l1.3-4.3A8.5 8.5 0 1 1 8 19.3l-4.5 1.2z" />
    <path d="M9 8.8c.2 3 2.7 5.6 5.8 6 .6.1 1.4-.5 1.5-1.1l-1.7-.9-.9.7c-1.1-.4-2-1.3-2.5-2.4l.7-.9-.9-1.7c-.6.1-2.1.9-2 2.3z" fill="currentColor" stroke="none" />
  </svg>
);
export const IconGithub = () => (
  <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" {...base}>
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
  </svg>
);
export const IconArrow = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={`h-4 w-4 ${className}`} {...base}>
    <path d="M7 17L17 7M8 7h9v9" />
  </svg>
);
export const IconDownload = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" {...base}>
    <path d="M12 4v11M7.500 10.500L12 15l4.500-4.500M5 20h14" />
  </svg>
);
export const IconChevron = ({ dir = "right" }: { dir?: "left" | "right" }) => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" {...base} style={{ transform: dir === "left" ? "scaleX(-1)" : undefined }}>
    <path d="M9 5l7 7-7 7" />
  </svg>
);
export const IconClose = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" {...base}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

/* ------------------------------ Drag-to-rotate (feeds WebGL scenes) ------------------------------ */

export type DragState = { down: boolean; dx: number; dy: number };

export function useDragRotate() {
  const drag = useRef<DragState>({ down: false, dx: 0, dy: 0 });
  const [grabbing, setGrabbing] = useState(false);
  const bind = {
    onPointerDown: (e: RPE<HTMLElement>) => {
      drag.current.down = true;
      setGrabbing(true);
      (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    },
    onPointerMove: (e: RPE<HTMLElement>) => {
      if (!drag.current.down) return;
      drag.current.dx += e.movementX;
      drag.current.dy += e.movementY;
    },
    onPointerUp: () => {
      drag.current.down = false;
      setGrabbing(false);
    },
    onPointerCancel: () => {
      drag.current.down = false;
      setGrabbing(false);
    },
  };
  return { drag, bind, grabbing };
}
