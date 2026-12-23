import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { SKILLS } from "../data";
import { clamp, clampDt, damp, makeLabel, useElementSize, useFontsReady } from "./common";
import { mouse } from "../lib/store";

export type DragState = { down: boolean; dx: number; dy: number };

const R = 2.5;
const halfW0 = (halfH: number, aspect: number) => halfH * aspect;

const words = SKILLS.flatMap((c, ci) => c.items.map((text) => ({ text, ci, color: c.color })));

/** Interactive 3D word-sphere of skills. Drag to spin; hover a category to light up its words. */
export default function SkillSphere({
  track,
  drag,
  activeCat,
  visible,
}: {
  track: RefObject<HTMLDivElement | null>;
  drag: RefObject<DragState>;
  activeCat: { current: number };
  visible?: RefObject<boolean>;
}) {
  const fonts = useFontsReady();
  const sizeRef = useElementSize(track);
  const group = useRef<THREE.Group>(null!);
  const fit = useRef<THREE.Group>(null!);
  const sprites = useRef<(THREE.Sprite | null)[]>([]);
  const rot = useRef({ y: 0.4, x: 0.25, vy: 0 });
  const weights = useRef<number[]>(words.map(() => 1));

  const labels = useMemo(() => {
    if (!fonts) return [];
    return words.map((w) =>
      makeLabel(w.text, {
        size: 40,
        color: "#ffffff",
        bg: "rgba(9,16,32,0.72)",
        border: w.color,
        padX: 26,
        padY: 13,
      }),
    );
  }, [fonts]);
  useEffect(() => () => labels.forEach((l) => l.texture.dispose()), [labels]);

  const positions = useMemo(
    () =>
      words.map((_, i) => {
        const n = words.length;
        const y = 1 - ((i + 0.5) * 2) / n;
        const r = Math.sqrt(1 - y * y);
        const th = Math.PI * (1 + Math.sqrt(5)) * i;
        return new THREE.Vector3(Math.cos(th) * r, y, Math.sin(th) * r).multiplyScalar(R);
      }),
    [],
  );
  const dotsGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const arr = new Float32Array(positions.length * 3);
    positions.forEach((p, i) => p.toArray(arr, i * 3));
    g.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    return g;
  }, [positions]);

  const glowTex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const x = c.getContext("2d")!;
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,235,190,0.95)");
    g.addColorStop(0.3, "rgba(230,180,95,0.35)");
    g.addColorStop(1, "rgba(214,165,83,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);

  useEffect(
    () => () => {
      dotsGeo.dispose();
      glowTex.dispose();
    },
    [dotsGeo, glowTex],
  );

  const v = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, rawDt) => {
    if (visible && !visible.current) return;
    const dt = clampDt(rawDt);
    const { w, h } = sizeRef.current;
    if (w && h) {
      const aspect = w / Math.max(1, h);
      const halfH = Math.tan(THREE.MathUtils.degToRad(20)) * 8.2;
      const sc = Math.min(1, (halfH * 0.94) / 2.95, (halfW0(halfH, aspect) * 0.92) / 3.6);
      fit.current.scale.setScalar(sc);
    }
    const d = drag.current!;
    const st = rot.current;
    const mx = d.dx;
    const my = d.dy;
    d.dx = 0;
    d.dy = 0;
    if (d.down) {
      st.y += mx * 0.008;
      st.x = clamp(st.x + my * 0.006, -1.0, 1.0);
      st.vy = damp(st.vy, (mx * 0.008) / Math.max(dt, 1 / 120), 12, dt);
    } else {
      st.y += (st.vy + 0.16) * dt;
      st.vy = damp(st.vy, 0, 1.8, dt);
      st.x = damp(st.x, 0.22 - mouse.sy * 0.25, 2, dt);
    }
    group.current.rotation.y = st.y;
    group.current.rotation.x = st.x;
    group.current.updateMatrix();

    const cat = activeCat.current;
    sprites.current.forEach((sp, i) => {
      if (!sp) return;
      v.copy(positions[i]).applyMatrix4(group.current.matrix);
      const f = (v.z + R) / (2 * R); // 0 back .. 1 front
      const match = cat < 0 || words[i].ci === cat ? 1 : 0;
      weights.current[i] = damp(weights.current[i], match, 6, dt);
      const w = weights.current[i];
      const m = sp.material as THREE.SpriteMaterial;
      m.opacity = (0.12 + 0.88 * Math.pow(f, 1.3)) * (0.14 + 0.86 * w);
      const base = 0.3 * (0.72 + f * 0.5) * (1 + (cat >= 0 ? w * 0.18 : 0));
      sp.scale.set(base * labels[i].aspect, base, 1);
    });
  });

  return (
    <group ref={fit}>
      <group ref={group}>
        <mesh>
          <icosahedronGeometry args={[R * 0.985, 2]} />
          <meshBasicMaterial wireframe color="#d6a553" transparent opacity={0.07} depthWrite={false} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation={[i === 0 ? Math.PI / 2 : i === 1 ? 0.5 : -0.5, i === 2 ? 0.8 : 0, i === 1 ? 0.6 : 0]}>
            <torusGeometry args={[R * 1.01, 0.008, 6, 128]} />
            <meshBasicMaterial color="#d6a553" transparent opacity={0.35} />
          </mesh>
        ))}
        <points geometry={dotsGeo}>
          <pointsMaterial color="#fff1cf" size={0.05} sizeAttenuation transparent opacity={0.9} depthWrite={false} />
        </points>
        {labels.map((l, i) => (
          <sprite
            key={i}
            position={positions[i]}
            ref={(el) => {
              sprites.current[i] = el;
            }}
          >
            <spriteMaterial map={l.texture} transparent depthWrite={false} toneMapped={false} />
          </sprite>
        ))}
      </group>
      <sprite scale={[3.2, 3.2, 1]}>
        <spriteMaterial map={glowTex} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.75} toneMapped={false} />
      </sprite>
    </group>
  );
}
