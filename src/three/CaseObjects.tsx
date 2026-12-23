import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { GOLD, GOLD_BRIGHT, clampDt, damp, rng } from "./common";
import { mouse } from "../lib/store";

type HoverRef = { current: boolean };
type VisRef = { current: boolean };

function useSway(root: React.RefObject<THREE.Group>, hover: HoverRef, tiltX = 0.38, visible?: VisRef) {
  const spin = useRef(0);
  const speed = useRef(0.3);
  useFrame((_, rawDt) => {
    if (visible && !visible.current) return;
    const dt = clampDt(rawDt);
    speed.current = damp(speed.current, hover.current ? 1.2 : 0.3, 3, dt);
    spin.current += speed.current * dt;
    root.current.rotation.y = spin.current + mouse.sx * 0.2;
    root.current.rotation.x = tiltX - mouse.sy * 0.1;
  });
}

/* ---------------- PG Locator: tiny city + map pin ---------------- */

export function PinCity({ hover, visible }: { hover: HoverRef; visible?: VisRef }) {
  const root = useRef<THREE.Group>(null!);
  const pin = useRef<THREE.Group>(null!);
  const ripples = useRef<(THREE.Mesh | null)[]>([]);
  useSway(root, hover, 0.38, visible);
  const buildings = useMemo(() => {
    const r = rng(5);
    return Array.from({ length: 16 }, (_, i) => ({
      x: ((i % 4) - 1.5) * 0.58 + (r() - 0.5) * 0.08,
      z: (Math.floor(i / 4) - 1.5) * 0.58 + (r() - 0.5) * 0.08,
      h: 0.25 + r() * r() * 1.3,
      lit: r() > 0.7,
    }));
  }, []);
  useFrame((s) => {
    if (visible && !visible.current) return;
    const t = s.clock.elapsedTime;
    pin.current.position.y = 1.55 + Math.sin(t * 2) * 0.12 + (hover.current ? 0.2 : 0);
    ripples.current.forEach((m, i) => {
      if (!m) return;
      const f = (t * 0.6 + i / 3) % 1;
      m.scale.setScalar(0.25 + f * 1.6);
      (m.material as THREE.MeshBasicMaterial).opacity = (1 - f) * 0.7;
    });
  });
  return (
    <group ref={root} position={[0, -0.55, 0]} scale={0.95}>
      <mesh position={[0, -0.06, 0]}>
        <cylinderGeometry args={[2.1, 2.1, 0.1, 64]} />
        <meshStandardMaterial color="#16294a" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <torusGeometry args={[2.1, 0.02, 8, 96]} />
        <meshStandardMaterial {...GOLD} />
      </mesh>
      {buildings.map((b, i) => (
        <mesh key={i} position={[b.x, b.h / 2, b.z]}>
          <boxGeometry args={[0.44, b.h, 0.44]} />
          <meshStandardMaterial
            color={b.lit ? "#e2b25f" : "#2c4a7c"}
            metalness={b.lit ? 0.9 : 0.45}
            roughness={0.32}
            emissive={b.lit ? "#8a5a1a" : "#0b1630"}
            emissiveIntensity={b.lit ? 0.35 : 0.5}
          />
        </mesh>
      ))}
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0.25, 0.02, 0.2]}
          ref={(el) => {
            ripples.current[i] = el;
          }}
        >
          <ringGeometry args={[0.9, 1, 48]} />
          <meshBasicMaterial color="#8c6116" transparent opacity={0.52} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      ))}
      <group ref={pin} position={[0.25, 1.55, 0.2]}>
        <mesh position={[0, 0.3, 0]}>
          <sphereGeometry args={[0.3, 32, 32]} />
          <meshStandardMaterial {...GOLD_BRIGHT} />
        </mesh>
        <mesh position={[0, -0.12, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.285, 0.62, 32]} />
          <meshStandardMaterial {...GOLD_BRIGHT} />
        </mesh>
        <mesh position={[0, 0.3, 0.2]}>
          <sphereGeometry args={[0.12, 20, 20]} />
          <meshStandardMaterial color="#10203c" roughness={0.3} />
        </mesh>
      </group>
    </group>
  );
}

/* ---------------- Café: cup + steam ---------------- */

export function Cup({ hover, visible }: { hover: HoverRef; visible?: VisRef }) {
  const root = useRef<THREE.Group>(null!);
  const steam = useRef<(THREE.Mesh | null)[]>([]);
  useSway(root, hover, 0.3, visible);
  const cupGeo = useMemo(
    () =>
      new THREE.LatheGeometry(
        [
          [0, 0],
          [0.45, 0],
          [0.56, 0.05],
          [0.76, 0.86],
          [0.8, 1.0],
          [0.73, 1.02],
          [0.69, 0.9],
          [0.5, 0.14],
          [0, 0.12],
        ].map(([x, y]) => new THREE.Vector2(x, y)),
        56,
      ),
    [],
  );
  const saucerGeo = useMemo(
    () =>
      new THREE.LatheGeometry(
        [
          [0, 0],
          [0.9, 0],
          [1.32, 0.1],
          [1.4, 0.16],
          [1.32, 0.17],
          [0.95, 0.09],
          [0, 0.07],
        ].map(([x, y]) => new THREE.Vector2(x, y)),
        64,
      ),
    [],
  );
  useEffect(
    () => () => {
      cupGeo.dispose();
      saucerGeo.dispose();
    },
    [cupGeo, saucerGeo],
  );
  useFrame((s) => {
    if (visible && !visible.current) return;
    const t = s.clock.elapsedTime;
    steam.current.forEach((m, i) => {
      if (!m) return;
      const f = (t * 0.32 + i / 5) % 1;
      m.position.set(Math.sin(f * 6 + i * 2) * 0.2 * (0.4 + f), 1.15 + f * 1.5, Math.cos(f * 5 + i) * 0.14);
      m.scale.setScalar(0.5 + f * 1.5);
      (m.material as THREE.MeshBasicMaterial).opacity = Math.sin(f * Math.PI) * 0.22;
    });
  });
  return (
    <group ref={root} position={[0, -0.95, 0]} scale={1.0}>
      <mesh geometry={saucerGeo}>
        <meshStandardMaterial color="#d9cfba" metalness={0.12} roughness={0.38} envMapIntensity={1.0} side={THREE.DoubleSide} />
      </mesh>
      <group position={[0, 0.16, 0]}>
        <mesh geometry={cupGeo}>
          <meshStandardMaterial color="#dfd5c0" metalness={0.12} roughness={0.36} envMapIntensity={1.05} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.9, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.7, 48]} />
          <meshStandardMaterial color="#341d10" roughness={0.18} metalness={0.12} />
        </mesh>
        <mesh position={[0, 1.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.765, 0.022, 10, 64]} />
          <meshStandardMaterial {...GOLD} />
        </mesh>
        <mesh position={[0.8, 0.56, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <torusGeometry args={[0.27, 0.058, 14, 28, Math.PI]} />
          <meshStandardMaterial color="#dfd5c0" metalness={0.12} roughness={0.36} envMapIntensity={1.05} />
        </mesh>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh
            key={i}
            ref={(el) => {
              steam.current[i] = el;
            }}
          >
            <sphereGeometry args={[0.16, 16, 16]} />
            <meshBasicMaterial color="#7d6b52" transparent opacity={0.16} depthWrite={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* ---------------- Discovery: cards + magnifier ---------------- */

export function Lens({ hover, visible }: { hover: HoverRef; visible?: VisRef }) {
  const root = useRef<THREE.Group>(null!);
  const lens = useRef<THREE.Group>(null!);
  const cards = useRef<(THREE.Group | null)[]>([]);
  useFrame((s, rawDt) => {
    if (visible && !visible.current) return;
    const dt = clampDt(rawDt);
    const t = s.clock.elapsedTime;
    // sway (not spin): the cards' fronts must always face the viewer
    root.current.rotation.y = damp(root.current.rotation.y, -0.3 + Math.sin(t * (hover.current ? 1.2 : 0.6)) * 0.45 + mouse.sx * 0.2, 4, dt);
    root.current.rotation.x = damp(root.current.rotation.x, 0.12 - mouse.sy * 0.1, 4, dt);
    const sp = hover.current ? 1.5 : 0.8;
    lens.current.position.set(Math.sin(t * sp) * 0.75, Math.cos(t * sp * 0.7) * 0.38 + 0.05, 0.85);
    cards.current.forEach((g, i) => {
      if (g) g.position.y = (i - 1) * 0.16 + Math.sin(t * 1.2 + i) * 0.06;
    });
  });
  const tints = ["#1d3a6b", "#243f73", "#2d4d86"];
  return (
    <group ref={root} position={[0, -0.05, 0]} rotation={[0.1, -0.35, 0]}>
      {[0, 1, 2].map((i) => (
        <group
          key={i}
          position={[(i - 1) * 0.28, (i - 1) * 0.16, (i - 1) * 0.5]}
          ref={(el) => {
            cards.current[i] = el;
          }}
        >
          <RoundedBox args={[2.1, 1.35, 0.06]} radius={0.03} smoothness={3}>
            <meshStandardMaterial color={tints[i]} metalness={0.5} roughness={0.3} envMapIntensity={1.1} />
          </RoundedBox>
          {[0, 1, 2].map((k) => (
            <mesh key={k} position={[-0.25 + (k === 0 ? 0.1 : 0), 0.38 - k * 0.3, 0.04]}>
              <boxGeometry args={[k === 0 ? 1.3 : 1.55 - k * 0.2, 0.09, 0.012]} />
              <meshStandardMaterial color={k === 0 ? "#e2b25f" : "#c9d3e6"} metalness={k === 0 ? 0.9 : 0.1} roughness={0.35} />
            </mesh>
          ))}
        </group>
      ))}
      <group ref={lens}>
        <mesh>
          <torusGeometry args={[0.52, 0.075, 18, 56]} />
          <meshStandardMaterial {...GOLD_BRIGHT} />
        </mesh>
        <mesh>
          <circleGeometry args={[0.5, 40]} />
          <meshBasicMaterial color="#1d3a6b" transparent opacity={0.14} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        <mesh position={[0.62, -0.62, 0]} rotation={[0, 0, Math.PI / 4]}>
          <cylinderGeometry args={[0.07, 0.085, 0.75, 16]} />
          <meshStandardMaterial {...GOLD} />
        </mesh>
      </group>
    </group>
  );
}

/* ---------------- Finance: coin stack ---------------- */

export function Coins({ hover, visible }: { hover: HoverRef; visible?: VisRef }) {
  const root = useRef<THREE.Group>(null!);
  const flip = useRef<THREE.Group>(null!);
  useSway(root, hover, 0.3, visible);
  const stack = useMemo(() => {
    const r = rng(12);
    return Array.from({ length: 7 }, (_, i) => ({ y: i * 0.17, x: (r() - 0.5) * 0.07, z: (r() - 0.5) * 0.07, ry: r() * 3 }));
  }, []);
  useFrame((s) => {
    if (visible && !visible.current) return;
    const t = s.clock.elapsedTime;
    flip.current.position.y = 1.85 + Math.sin(t * 1.6) * 0.15;
    flip.current.rotation.x = t * (hover.current ? 5 : 2.2);
  });
  return (
    <group ref={root} position={[0, -1.05, 0]}>
      {stack.map((c, i) => (
        <group key={i} position={[c.x, c.y, c.z]} rotation={[0, c.ry, 0]}>
          <mesh>
            <cylinderGeometry args={[0.78, 0.78, 0.14, 64]} />
            <meshStandardMaterial {...GOLD} />
          </mesh>
          <mesh position={[0, 0.072, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.6, 0.02, 8, 64]} />
            <meshStandardMaterial {...GOLD_BRIGHT} />
          </mesh>
        </group>
      ))}
      <group ref={flip} position={[0, 1.85, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.62, 0.62, 0.12, 64]} />
          <meshStandardMaterial {...GOLD_BRIGHT} />
        </mesh>
        <mesh rotation={[0, 0, 0]} position={[0, 0, 0.065]}>
          <torusGeometry args={[0.44, 0.02, 8, 48]} />
          <meshStandardMaterial {...GOLD} />
        </mesh>
        <mesh rotation={[0, 0, 0]} position={[0, 0, -0.065]}>
          <torusGeometry args={[0.44, 0.02, 8, 48]} />
          <meshStandardMaterial {...GOLD} />
        </mesh>
      </group>
    </group>
  );
}
