import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { GOLD, GOLD_BRIGHT, NAVY, clampDt, damp, rng } from "./common";
import { mouse } from "../lib/store";

type HoverRef = { current: boolean };
type VisRef = { current: boolean };

/* ------------------------------ Gears ------------------------------ */

function makeGear(teeth: number, ro: number, ri: number, hole: number, depth: number, windows: number) {
  const s = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const pts: [number, number][] = [
      [a, ri],
      [a + step * 0.16, ro],
      [a + step * 0.5, ro],
      [a + step * 0.66, ri],
    ];
    pts.forEach(([ang, r], j) => {
      const x = Math.cos(ang) * r;
      const y = Math.sin(ang) * r;
      if (i === 0 && j === 0) s.moveTo(x, y);
      else s.lineTo(x, y);
    });
  }
  s.closePath();
  const h = new THREE.Path();
  h.absarc(0, 0, hole, 0, Math.PI * 2, true);
  s.holes.push(h);
  for (let k = 0; k < windows; k++) {
    const a = (k / windows) * Math.PI * 2;
    const w = new THREE.Path();
    w.absarc(Math.cos(a) * (ri + hole) * 0.52, Math.sin(a) * (ri + hole) * 0.52, (ri - hole) * 0.24, 0, Math.PI * 2, true);
    s.holes.push(w);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.03, bevelSegments: 2, curveSegments: 28 });
  g.translate(0, 0, -depth / 2);
  return g;
}

export function Gears({ hover, visible }: { hover: HoverRef; visible?: VisRef }) {
  const root = useRef<THREE.Group>(null!);
  const a = useRef<THREE.Group>(null!);
  const b = useRef<THREE.Group>(null!);
  const c = useRef<THREE.Group>(null!);
  const g1 = useMemo(() => makeGear(12, 1.05, 0.86, 0.28, 0.38, 6), []);
  const g2 = useMemo(() => makeGear(8, 0.72, 0.55, 0.17, 0.38, 0), []);
  const g3 = useMemo(() => makeGear(6, 0.46, 0.34, 0.1, 0.3, 0), []);
  const speed = useRef(0.5);
  const rot = useRef(0);
  useEffect(() => () => [g1, g2, g3].forEach((g) => g.dispose()), [g1, g2, g3]);
  useFrame((s, rawDt) => {
    if (visible && !visible.current) return;
    const dt = clampDt(rawDt);
    speed.current = damp(speed.current, hover.current ? 2.1 : 0.55, 3, dt);
    rot.current += speed.current * dt;
    a.current.rotation.z = rot.current;
    b.current.rotation.z = Math.PI - 0.26 - rot.current * 1.5;
    c.current.rotation.z = -rot.current * 2 + 0.3;
    root.current.rotation.y = damp(root.current.rotation.y, Math.sin(s.clock.elapsedTime * 0.5) * 0.3 + mouse.sx * 0.25, 4, dt);
    root.current.rotation.x = damp(root.current.rotation.x, 0.22 - mouse.sy * 0.12, 4, dt);
  });
  return (
    <group ref={root} scale={0.92} position={[0, -0.05, 0]}>
      <group position={[-0.82, -0.05, 0]}>
        <group ref={a}>
          <mesh geometry={g1}>
            <meshStandardMaterial {...GOLD} />
          </mesh>
        </group>
      </group>
      <group position={[0.8, 0.12, 0]}>
        <group ref={b}>
          <mesh geometry={g2}>
            <meshStandardMaterial color="#2f5a9e" metalness={0.75} roughness={0.28} envMapIntensity={1.2} />
          </mesh>
        </group>
      </group>
      <group position={[0.36, 1.02, 0.02]}>
        <group ref={c}>
          <mesh geometry={g3}>
            <meshStandardMaterial {...GOLD_BRIGHT} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

/* ------------------------------ Bars (sorted process) ------------------------------ */

const SORTED = [0.55, 0.92, 1.28, 1.68, 2.12, 2.6];
const SHUFFLED = [1.68, 0.55, 2.6, 0.92, 2.12, 1.28];

export function Bars({ hover, visible }: { hover: HoverRef; visible?: VisRef }) {
  const root = useRef<THREE.Group>(null!);
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const cur = useRef(SHUFFLED.slice());
  const ball = useRef<THREE.Mesh>(null!);
  const colors = useMemo(() => SORTED.map((_, i) => new THREE.Color("#2b4a80").lerp(new THREE.Color("#e2b25f"), i / (SORTED.length - 1))), []);
  useFrame((s, rawDt) => {
    if (visible && !visible.current) return;
    const dt = clampDt(rawDt);
    const t = s.clock.elapsedTime;
    const cyc = t % 7;
    const sorted = hover.current || (cyc > 2.2 && cyc < 6.2);
    cur.current.forEach((h, i) => {
      const nh = damp(h, sorted ? SORTED[i] : SHUFFLED[i], 4.5, dt);
      cur.current[i] = nh;
      const m = refs.current[i];
      if (m) {
        m.scale.y = nh;
        m.position.y = nh / 2 - 1.35;
      }
    });
    const k = (t * 1.1) % SORTED.length;
    const i0 = Math.floor(k);
    const f = k - i0;
    const x = (i: number) => (i - 2.5) * 0.62;
    if (i0 >= SORTED.length - 1 || !sorted) {
      ball.current.visible = false;
    } else {
      ball.current.visible = true;
      const y0 = cur.current[i0] - 1.35;
      const y1 = cur.current[i0 + 1] - 1.35;
      ball.current.position.set(x(i0) + (x(i0 + 1) - x(i0)) * f, y0 + (y1 - y0) * f + 0.28 + Math.sin(f * Math.PI) * 0.55, 0);
    }
    root.current.rotation.y = damp(root.current.rotation.y, -0.5 + Math.sin(t * 0.5) * 0.18 + mouse.sx * 0.3, 4, dt);
    root.current.rotation.x = damp(root.current.rotation.x, 0.18 - mouse.sy * 0.1, 4, dt);
  });
  return (
    <group ref={root} position={[0, 0.1, 0]} scale={0.95}>
      {SORTED.map((_, i) => (
        <RoundedBox
          key={i}
          ref={(el) => {
            refs.current[i] = el as unknown as THREE.Mesh;
          }}
          args={[0.46, 1, 0.46]}
          radius={0.035}
          smoothness={3}
          position={[(i - 2.5) * 0.62, 0, 0]}
        >
          <meshStandardMaterial color={colors[i]} metalness={0.7} roughness={0.28} envMapIntensity={1.2} />
        </RoundedBox>
      ))}
      <mesh ref={ball}>
        <sphereGeometry args={[0.15, 24, 24]} />
        <meshStandardMaterial color="#e8b85b" emissive="#b87e1e" emissiveIntensity={0.75} roughness={0.2} />
      </mesh>
      <mesh position={[0, -1.38, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.2, 1.4]} />
        <meshBasicMaterial color="#162133" transparent opacity={0.12} />
      </mesh>
    </group>
  );
}

/* ------------------------------ Neural net ------------------------------ */

export function Neural({ hover, visible }: { hover: HoverRef; visible?: VisRef }) {
  const root = useRef<THREE.Group>(null!);
  const nodeRefs = useRef<(THREE.Mesh | null)[]>([]);
  const pulseRefs = useRef<(THREE.Mesh | null)[]>([]);
  const speed = useRef(0.5);
  const rotY = useRef(0);
  const { nodes, edges, lineGeo, pulses } = useMemo(() => {
    const layers = [3, 4, 4, 2];
    const r = rng(9);
    const ns: { p: THREE.Vector3; layer: number }[] = [];
    const idx: number[][] = [];
    layers.forEach((n, li) => {
      idx.push([]);
      for (let j = 0; j < n; j++) {
        ns.push({ p: new THREE.Vector3((li - 1.5) * 1.15, (j - (n - 1) / 2) * 0.78, ((li + j) % 2 === 0 ? 1 : -1) * 0.35), layer: li });
        idx[li].push(ns.length - 1);
      }
    });
    const es: [number, number][] = [];
    for (let li = 0; li < layers.length - 1; li++) idx[li].forEach((a) => idx[li + 1].forEach((b) => es.push([a, b])));
    const arr = new Float32Array(es.length * 6);
    es.forEach(([a, b], i) => {
      ns[a].p.toArray(arr, i * 6);
      ns[b].p.toArray(arr, i * 6 + 3);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    const ps = Array.from({ length: 12 }, () => ({ e: Math.floor(r() * es.length), off: r(), sp: 0.5 + r() * 0.5 }));
    return { nodes: ns, edges: es, lineGeo: g, pulses: ps };
  }, []);
  useEffect(() => () => lineGeo.dispose(), [lineGeo]);
  const nodeCol = ["#c89132", "#14757c", "#1e4b82", "#8c5c12"];
  useFrame((s, rawDt) => {
    if (visible && !visible.current) return;
    const dt = clampDt(rawDt);
    const t = s.clock.elapsedTime;
    speed.current = damp(speed.current, hover.current ? 1.4 : 0.35, 3, dt);
    rotY.current += speed.current * dt;
    root.current.rotation.y = rotY.current * 0.6 + mouse.sx * 0.3;
    root.current.rotation.x = 0.15 - mouse.sy * 0.1;
    nodeRefs.current.forEach((m, i) => {
      if (m) m.scale.setScalar(1 + Math.sin(t * 2.2 + i * 0.9) * 0.14 + (hover.current ? 0.12 : 0));
    });
    pulseRefs.current.forEach((m, i) => {
      if (!m) return;
      const p = pulses[i];
      const f = (t * p.sp * (hover.current ? 2 : 1) + p.off) % 1;
      const [a, b] = edges[p.e];
      m.position.lerpVectors(nodes[a].p, nodes[b].p, f);
      m.scale.setScalar(Math.sin(f * Math.PI) * 1.2 + 0.1);
    });
  });
  return (
    <group ref={root} scale={1.05}>
      <lineSegments geometry={lineGeo}>
        <lineBasicMaterial color="#185d66" transparent opacity={0.42} />
      </lineSegments>
      {nodes.map((n, i) => (
        <mesh
          key={i}
          position={n.p}
          ref={(el) => {
            nodeRefs.current[i] = el;
          }}
        >
          <sphereGeometry args={[0.14, 24, 24]} />
          <meshStandardMaterial color={nodeCol[n.layer]} emissive={nodeCol[n.layer]} emissiveIntensity={0.3} metalness={0.45} roughness={0.28} />
        </mesh>
      ))}
      {pulses.map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            pulseRefs.current[i] = el;
          }}
        >
          <sphereGeometry args={[0.068, 12, 12]} />
          <meshBasicMaterial color="#162133" toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------ Lattice ------------------------------ */

export function Lattice({ hover, visible }: { hover: HoverRef; visible?: VisRef }) {
  const root = useRef<THREE.Group>(null!);
  const inst = useRef<THREE.InstancedMesh>(null!);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const geo = useMemo(() => new RoundedBoxGeometry(1, 1, 1, 3, 0.05), []);
  const edge = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), []);
  const cells = useMemo(() => {
    const a: [number, number, number][] = [];
    for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) a.push([x, y, z]);
    return a;
  }, []);
  const spread = useRef(0.7);
  useEffect(() => {
    const gold = new THREE.Color("#e2b25f");
    const navy = new THREE.Color("#35609f");
    cells.forEach(([x, y, z], i) => inst.current.setColorAt(i, (x + y + z) % 2 === 0 ? gold : navy));
    inst.current.instanceColor!.needsUpdate = true;
    return () => {
      geo.dispose();
      edge.dispose();
    };
  }, [cells, geo, edge]);
  useFrame((s, rawDt) => {
    if (visible && !visible.current) return;
    const dt = clampDt(rawDt);
    const t = s.clock.elapsedTime;
    spread.current = damp(spread.current, (hover.current ? 0.98 : 0.68) + Math.sin(t * 1.1) * 0.06, 4, dt);
    cells.forEach(([x, y, z], i) => {
      dummy.position.set(x * spread.current, y * spread.current, z * spread.current);
      const k = 0.5 + Math.sin(t * 2 + i * 0.7) * 0.04;
      dummy.scale.setScalar(k);
      dummy.updateMatrix();
      inst.current.setMatrixAt(i, dummy.matrix);
    });
    inst.current.instanceMatrix.needsUpdate = true;
    root.current.rotation.y = t * 0.4 + mouse.sx * 0.4;
    root.current.rotation.x = t * 0.22 - mouse.sy * 0.2;
  });
  return (
    <group ref={root} scale={0.82}>
      <instancedMesh ref={inst} args={[geo, undefined, 27]}>
        <meshStandardMaterial metalness={0.85} roughness={0.28} envMapIntensity={1.25} />
      </instancedMesh>
      <lineSegments geometry={edge} scale={2.45}>
        <lineBasicMaterial color="#8c6116" transparent opacity={0.42} />
      </lineSegments>
    </group>
  );
}

export { NAVY };
