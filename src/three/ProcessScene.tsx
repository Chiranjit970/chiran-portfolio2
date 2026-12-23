import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { STEPS } from "../data";
import { mouse } from "../lib/store";
import { clamp, clampDt, damp, makeLabel, useElementSize, useFontsReady } from "./common";

const N = STEPS.length;
const SEG = 220;
const RAD = 10;

/** A glowing path with five stations. Work items drift through it: messy before the active step, orderly after. */
export default function ProcessScene({
  active,
  track,
  visible,
}: {
  active: { current: number };
  track: RefObject<HTMLDivElement | null>;
  visible?: RefObject<boolean>;
}) {
  const fit = useRef<THREE.Group>(null!);
  const root = useRef<THREE.Group>(null!);
  const token = useRef<THREE.Mesh>(null!);
  const tokenGlow = useRef<THREE.Sprite>(null!);
  const nodeRefs = useRef<(THREE.Group | null)[]>([]);
  const nodeMats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const labelRefs = useRef<(THREE.Sprite | null)[]>([]);
  const itemRefs = useRef<(THREE.Mesh | null)[]>([]);
  const prog = useRef(0);
  const fonts = useFontsReady();
  const sizeRef = useElementSize(track);

  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(-3.4, -1.5, 0),
          new THREE.Vector3(-1.7, 1.1, 1.1),
          new THREE.Vector3(0.1, -1.0, -0.9),
          new THREE.Vector3(1.9, 1.2, 0.7),
          new THREE.Vector3(3.4, -0.7, -0.3),
        ],
        false,
        "centripetal",
      ),
    [],
  );
  const baseGeo = useMemo(() => new THREE.TubeGeometry(curve, SEG, 0.032, RAD, false), [curve]);
  const lit = useMemo(() => new THREE.TubeGeometry(curve, SEG, 0.058, RAD, false), [curve]);
  const nodes = useMemo(() => STEPS.map((_, i) => curve.getPointAt(i / (N - 1))), [curve]);
  const glowTex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const x = c.getContext("2d")!;
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,230,170,1)");
    g.addColorStop(0.25, "rgba(240,190,100,0.55)");
    g.addColorStop(1, "rgba(214,165,83,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  const labels = useMemo(() => {
    if (!fonts) return [];
    return STEPS.map((s) =>
      makeLabel(`${s.n}  ${s.title}`, { size: 38, color: "#fff4dc", bg: "rgba(10,18,34,0.88)", border: "rgba(214,165,83,0.82)", padX: 24, padY: 12 }),
    );
  }, [fonts]);
  const items = useMemo(() => Array.from({ length: 16 }, (_, i) => ({ k: i / 16, seed: Math.random() * 100 })), []);

  useEffect(
    () => () => {
      baseGeo.dispose();
      lit.dispose();
      glowTex.dispose();
    },
    [baseGeo, lit, glowTex],
  );
  useEffect(() => () => labels.forEach((l) => l.texture.dispose()), [labels]);

  const tmp = useMemo(() => new THREE.Vector3(), []);
  const colGold = useMemo(() => new THREE.Color("#b8801e"), []);
  const colCoral = useMemo(() => new THREE.Color("#b85232"), []);
  const colDim = useMemo(() => new THREE.Color("#2b456f"), []);
  const colBright = useMemo(() => new THREE.Color("#e6a938"), []);

  useFrame((s, rawDt) => {
    if (visible && !visible.current) return;
    const dt = clampDt(rawDt);
    const t = s.clock.elapsedTime;
    const a = active.current;
    const { w, h } = sizeRef.current;
    if (w && h) {
      const aspect = w / Math.max(1, h);
      const halfH = Math.tan(THREE.MathUtils.degToRad(20)) * 8.2;
      fit.current.scale.setScalar(Math.min(1.1, (halfH * aspect * 0.96) / 4.5, halfH / 2.7));
    }
    prog.current = damp(prog.current, a / (N - 1), 2.6, dt);
    const p = clamp(prog.current, 0, 1);

    // reveal lit tube up to progress
    const count = Math.floor(p * SEG) * RAD * 6;
    lit.setDrawRange(0, Math.max(0, count));

    curve.getPointAt(p, tmp);
    token.current.position.copy(tmp);
    tokenGlow.current.position.copy(tmp);
    tokenGlow.current.scale.setScalar(1.1 + Math.sin(t * 4) * 0.15);

    nodeRefs.current.forEach((g, i) => {
      if (!g) return;
      const isA = i === a;
      const sc = damp(g.scale.x, isA ? 1.7 : i < a ? 1.15 : 0.9, 6, dt);
      g.scale.setScalar(sc);
      g.rotation.y += dt * (isA ? 2.2 : 0.6);
      const m = nodeMats.current[i];
      if (m) {
        const target = isA ? colBright : i < a ? colGold : colDim;
        m.color.lerp(target, 1 - Math.exp(-dt * 6));
        m.emissive.copy(m.color);
        m.emissiveIntensity = damp(m.emissiveIntensity, isA ? 1.1 : i < a ? 0.45 : 0.15, 6, dt);
      }
      const l = labelRefs.current[i];
      if (l) (l.material as THREE.SpriteMaterial).opacity = damp((l.material as THREE.SpriteMaterial).opacity, isA ? 1 : 0.35, 6, dt);
    });

    // work items: scattered before the active step, aligned after
    const itemLerp = 1 - Math.exp(-9.5 * dt);
    itemRefs.current.forEach((m, i) => {
      if (!m) return;
      const it = items[i];
      const u = (it.k + t * 0.045) % 1;
      curve.getPointAt(u, tmp);
      const messy = THREE.MathUtils.smoothstep(u, p - 0.02, p + 0.12);
      const amp = 0.03 + messy * 0.55;
      m.position.set(
        tmp.x + Math.sin(t * 1.3 + it.seed) * amp,
        tmp.y + Math.cos(t * 1.1 + it.seed * 1.7) * amp,
        tmp.z + Math.sin(t * 0.9 + it.seed * 2.3) * amp,
      );
      m.rotation.set(t * messy * 2 + it.seed, t * messy * 1.5, 0);
      const mat = m.material as THREE.MeshStandardMaterial;
      mat.color.lerp(messy > 0.5 ? colCoral : colGold, itemLerp);
      mat.emissive.copy(mat.color);
    });

    // camera-ish motion
    const focus = nodes[a];
    root.current.position.x = damp(root.current.position.x, -focus.x * 0.22, 3, dt);
    root.current.position.y = damp(root.current.position.y, -focus.y * 0.12, 3, dt);
    root.current.rotation.y = damp(root.current.rotation.y, Math.sin(t * 0.3) * 0.18 + mouse.sx * 0.28, 3, dt);
    root.current.rotation.x = damp(root.current.rotation.x, 0.12 - mouse.sy * 0.12, 3, dt);
  });

  return (
    <group ref={fit}>
    <group ref={root}>
      <mesh geometry={baseGeo}>
        <meshBasicMaterial color="#42587b" transparent opacity={0.44} />
      </mesh>
      <mesh geometry={lit}>
        <meshStandardMaterial color="#c98e24" emissive="#8c5f14" emissiveIntensity={0.65} metalness={0.8} roughness={0.25} />
      </mesh>

      {nodes.map((p, i) => (
        <group key={i} position={p}>
          <group
            ref={(el) => {
              nodeRefs.current[i] = el;
            }}
          >
            <mesh>
              <icosahedronGeometry args={[0.2, 1]} />
              <meshStandardMaterial
                ref={(el) => {
                  nodeMats.current[i] = el;
                }}
                color="#33507f"
                metalness={0.7}
                roughness={0.25}
                envMapIntensity={1.2}
                flatShading
              />
            </mesh>
            <mesh rotation={[Math.PI / 2.4, 0.3, 0]}>
              <torusGeometry args={[0.36, 0.012, 8, 56]} />
              <meshBasicMaterial color="#f0c06a" transparent opacity={0.7} />
            </mesh>
          </group>
          {labels[i] && (
            <sprite
              position={[0, i % 2 === 0 ? -0.72 : 0.72, 0]}
              scale={[0.42 * labels[i].aspect, 0.42, 1]}
              ref={(el) => {
                labelRefs.current[i] = el;
              }}
            >
              <spriteMaterial map={labels[i].texture} transparent opacity={0.35} depthWrite={false} toneMapped={false} />
            </sprite>
          )}
        </group>
      ))}

      {items.map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            itemRefs.current[i] = el;
          }}
        >
          <boxGeometry args={[0.1, 0.1, 0.1]} />
          <meshStandardMaterial color="#f0c06a" emissive="#f0c06a" emissiveIntensity={0.6} metalness={0.5} roughness={0.3} />
        </mesh>
      ))}

      <mesh ref={token}>
        <sphereGeometry args={[0.12, 20, 20]} />
        <meshBasicMaterial color="#162133" toneMapped={false} />
      </mesh>
      <sprite ref={tokenGlow} scale={[1.2, 1.2, 1]}>
        <spriteMaterial map={glowTex} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </sprite>
    </group>
    </group>
  );
}
