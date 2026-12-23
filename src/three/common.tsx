import { Suspense, useEffect, useRef, useState, type HTMLAttributes, type ReactNode, type RefObject } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { PerspectiveCamera, View } from "@react-three/drei";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { flags, mouse } from "../lib/store";

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */

export function rng(seed: number) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const damp = THREE.MathUtils.damp;
export const clamp = THREE.MathUtils.clamp;
export const lerp = THREE.MathUtils.lerp;
export const clampDt = (dt: number) => (dt > 0.05 ? 0.05 : dt);

export const GOLD = { color: "#e6b762", metalness: 1, roughness: 0.24, envMapIntensity: 1.9 } as const;
export const GOLD_BRIGHT = { color: "#f7d791", metalness: 1, roughness: 0.16, envMapIntensity: 2 } as const;
export const NAVY = { color: "#1d3358", metalness: 0.55, roughness: 0.3, envMapIntensity: 1 } as const;
export const IVORY = { color: "#f3eee3", metalness: 0.05, roughness: 0.4, envMapIntensity: 0.9 } as const;

export function useFontsReady() {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    let alive = true;
    const done = () => alive && setOk(true);
    Promise.all([
      document.fonts.load('600 32px "Inter Variable"'),
      document.fonts.load('500 32px "Fraunces Variable"'),
    ])
      .then(() => document.fonts.ready)
      .then(done)
      .catch(done);
    return () => {
      alive = false;
    };
  }, []);
  return ok;
}

type LabelOpts = {
  font?: string;
  size?: number;
  color?: string;
  bg?: string | null;
  border?: string | null;
  padX?: number;
  padY?: number;
  radius?: number;
  glow?: string | null;
};

/** Renders text into a canvas texture. Returns the texture and its aspect ratio. */
export function makeLabel(text: string, o: LabelOpts = {}) {
  const {
    font = '600 {s}px "Inter Variable", system-ui, sans-serif',
    size = 44,
    color = "#f6f4ef",
    bg = null,
    border = null,
    padX = 28,
    padY = 16,
    radius = 999,
    glow = null,
  } = o;
  const scale = flags.mobile ? 3 : 2.5;
  const f = font.replace("{s}", String(size * scale));
  const meas = document.createElement("canvas").getContext("2d")!;
  meas.font = f;
  const tw = Math.ceil(meas.measureText(text).width);
  const gp = glow ? 14 * scale : 0;
  const w = tw + (padX * 2 + 4) * scale + gp * 2;
  const h = (size + padY * 2 + 4) * scale + gp * 2;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  const rx = gp + 2 * scale;
  const ry = gp + 2 * scale;
  const rw = w - rx * 2;
  const rh = h - ry * 2;
  const rad = Math.min(radius * scale, rh / 2);
  if (bg || border) {
    ctx.beginPath();
    ctx.roundRect(rx, ry, rw, rh, rad);
    if (glow) {
      ctx.shadowColor = glow;
      ctx.shadowBlur = 14 * scale;
    }
    if (bg) {
      ctx.fillStyle = bg;
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    if (border) {
      ctx.lineWidth = 2 * scale;
      ctx.strokeStyle = border;
      ctx.stroke();
    }
  }
  ctx.font = f;
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if (!bg && !border && glow) {
    ctx.shadowColor = glow;
    ctx.shadowBlur = 10 * scale;
  }
  ctx.fillText(text, w / 2, h / 2 + scale);
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.generateMipmaps = true;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.needsUpdate = true;
  return { texture, aspect: w / h };
}

/** Tracks an element's width & height via ResizeObserver (avoids getBoundingClientRect inside useFrame). */
export function useElementSize(ref: RefObject<HTMLElement | null>) {
  const size = useRef({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      size.current.w = el.clientWidth;
      size.current.h = el.clientHeight;
    };
    update();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

/* ------------------------------------------------------------------ */
/* pointer relative to a DOM tracking element                          */
/* ------------------------------------------------------------------ */

export function useViewPointer(track?: RefObject<HTMLElement | null>, visible?: RefObject<boolean>) {
  const p = useRef({ x: 0, y: 0, sx: 0, sy: 0, inside: false });
  useFrame((_, rawDt) => {
    if (visible && !visible.current) return;
    if (!mouse.moved) return;
    const el = track?.current;
    if (!el) return;
    const dt = clampDt(rawDt);
    const r = el.getBoundingClientRect();
    const x = ((mouse.cx - r.left) / Math.max(1, r.width)) * 2 - 1;
    const y = -(((mouse.cy - r.top) / Math.max(1, r.height)) * 2 - 1);
    const inside = Math.abs(x) <= 1 && Math.abs(y) <= 1;
    p.current.x = x;
    p.current.y = y;
    p.current.inside = inside;
    const k = inside ? 1 : 0;
    p.current.sx = damp(p.current.sx, x * k, 4, dt);
    p.current.sy = damp(p.current.sy, y * k, 4, dt);
  });
  return p;
}

/* ------------------------------------------------------------------ */
/* environment + lights + stage                                        */
/* ------------------------------------------------------------------ */

const envCache = new WeakMap<THREE.WebGLRenderer, THREE.Texture>();
function getEnv(gl: THREE.WebGLRenderer) {
  let t = envCache.get(gl);
  if (!t) {
    const pm = new THREE.PMREMGenerator(gl);
    t = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    envCache.set(gl, t);
  }
  return t;
}

function Env({ intensity }: { intensity: number }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    scene.environment = getEnv(gl);
    scene.environmentIntensity = intensity;
    return () => {
      scene.environment = null;
    };
  }, [gl, scene, intensity]);
  return null;
}

export function Lights({ k = 1 }: { k?: number }) {
  return (
    <>
      <ambientLight intensity={0.3 * k} />
      <directionalLight position={[4, 5, 5]} intensity={2.4 * k} color="#ffe2b0" />
      <directionalLight position={[-5, -1, 3]} intensity={1.4 * k} color="#7fb2ff" />
      <pointLight position={[0, 0, 5]} intensity={8 * k} color="#fff1d6" distance={14} />
    </>
  );
}

type StageProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
  children?: ReactNode;
  cam?: [number, number, number];
  fov?: number;
  light?: number;
  env?: number;
  domRef?: RefObject<HTMLDivElement | null>;
  visRef?: RefObject<boolean>;
};

/** A transparent DOM box that becomes a window into the shared WebGL canvas. */
export function Stage({ children, cam = [0, 0, 7], fov = 38, light = 1.2, env = 1.4, domRef, visRef, className, ...rest }: StageProps) {
  const localRef = useRef<HTMLDivElement>(null);
  const targetRef = domRef ?? localRef;
  useEffect(() => {
    if (!visRef) return;
    const el = targetRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      visRef.current = true;
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        visRef.current = e.isIntersecting;
      },
      { rootMargin: "280px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [visRef, targetRef]);

  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <View ref={targetRef as any} className={`view ${className ?? ""}`} {...rest}>
      <PerspectiveCamera makeDefault position={cam} fov={fov} near={0.1} far={100} />
      <Env intensity={env} />
      <Lights k={light} />
      <Suspense fallback={null}>{children}</Suspense>
    </View>
  );
}
