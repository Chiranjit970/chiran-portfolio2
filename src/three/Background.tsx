import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { flags, mouse, scroll } from "../lib/store";
import { clampDt, rng, damp } from "./common";

/** Camera travels this far (world units) per viewport-height of scrolling. */
const UNITS_PER_SCREEN = 5.2;

const DUST_VERT = /* glsl */ `
  attribute float aSize;
  attribute float aSeed;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uPx;
  varying vec3 vColor;
  varying float vA;
  void main() {
    vec3 p = position;
    p.x += sin(uTime * 0.15 + aSeed * 20.0) * 0.6;
    p.y += cos(uTime * 0.12 + aSeed * 17.0) * 0.5;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float tw = 0.6 + 0.4 * sin(uTime * (0.5 + aSeed * 1.7) + aSeed * 50.0);
    gl_PointSize = aSize * uPx * (22.0 / -mv.z);
    vColor = aColor;
    vA = tw * smoothstep(60.0, 8.0, -mv.z);
  }
`;
const DUST_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vA;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.05, d);
    gl_FragColor = vec4(vColor, a * vA * 0.85);
  }
`;

function Dust() {
  const mat = useRef<THREE.ShaderMaterial>(null!);
  const { geo } = useMemo(() => {
    const r = rng(7);
    const n = flags.mobile ? 1100 : 2600;
    const pos = new Float32Array(n * 3);
    const col = new Float32Array(n * 3);
    const size = new Float32Array(n);
    const seed = new Float32Array(n);
    const gold = new THREE.Color("#d6a553");
    const ivory = new THREE.Color("#f6f4ef");
    const ice = new THREE.Color("#8fb4ff");
    const c = new THREE.Color();
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (r() - 0.5) * 64;
      pos[i * 3 + 1] = 16 - r() * 150;
      pos[i * 3 + 2] = 8 - r() * 48;
      const k = r();
      c.copy(k < 0.5 ? gold : k < 0.82 ? ivory : ice);
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
      size[i] = 0.5 + Math.pow(r(), 3) * 2.4;
      seed[i] = r();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    return { geo: g };
  }, []);
  useEffect(() => () => geo.dispose(), [geo]);
  useFrame((s) => {
    mat.current.uniforms.uTime.value = s.clock.elapsedTime;
    mat.current.uniforms.uPx.value = s.gl.getPixelRatio();
  });
  return (
    <points geometry={geo} frustumCulled={false}>
      <shaderMaterial
        ref={mat}
        vertexShader={DUST_VERT}
        fragmentShader={DUST_FRAG}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={{ uTime: { value: 0 }, uPx: { value: 1 } }}
      />
    </points>
  );
}

type ShapeDef = {
  g: number;
  p: [number, number, number];
  s: number;
  spin: [number, number, number];
  color: string;
  o: number;
};

const GEOS = [
  () => new THREE.IcosahedronGeometry(1, 0),
  () => new THREE.OctahedronGeometry(1.1, 0),
  () => new THREE.TorusGeometry(1, 0.3, 8, 28),
  () => new THREE.BoxGeometry(1.5, 1.5, 1.5),
  () => new THREE.TetrahedronGeometry(1.3, 0),
  () => new THREE.DodecahedronGeometry(1, 0),
  () => new THREE.TorusKnotGeometry(0.8, 0.22, 90, 8, 2, 3),
];

function Shapes() {
  const refs = useRef<(THREE.Group | null)[]>([]);
  const { defs, geos, edges } = useMemo(() => {
    const r = rng(21);
    const n = flags.mobile ? 11 : 20;
    const palette = ["#d6a553", "#d6a553", "#8fb4ff", "#6fd6c8", "#ef8a6a", "#f6f4ef"];
    const d: ShapeDef[] = [];
    for (let i = 0; i < n; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      d.push({
        g: Math.floor(r() * GEOS.length),
        p: [side * (4 + r() * 12), 2 - (i / n) * 98 - r() * 4, -2 - r() * 20],
        s: 0.8 + r() * 1.9,
        spin: [(r() - 0.5) * 0.4, (r() - 0.5) * 0.5, (r() - 0.5) * 0.3],
        color: palette[Math.floor(r() * palette.length)],
        o: 0.12 + r() * 0.2,
      });
    }
    const gs = GEOS.map((f) => f());
    const es = gs.map((g) => new THREE.EdgesGeometry(g, 25));
    return { defs: d, geos: gs, edges: es };
  }, []);
  useEffect(
    () => () => {
      geos.forEach((g) => g.dispose());
      edges.forEach((e) => e.dispose());
    },
    [geos, edges],
  );

  useFrame((s, rawDt) => {
    const dt = clampDt(rawDt);
    const boost = 1 + Math.min(6, Math.abs(scroll.svel) * 0.012);
    const t = s.clock.elapsedTime;
    refs.current.forEach((g, i) => {
      if (!g) return;
      const d = defs[i];
      g.rotation.x += d.spin[0] * dt * boost;
      g.rotation.y += d.spin[1] * dt * boost;
      g.rotation.z += d.spin[2] * dt * boost;
      g.position.y = d.p[1] + Math.sin(t * 0.3 + i * 1.7) * 0.4;
    });
  });

  return (
    <>
      {defs.map((d, i) => (
        <group
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          position={d.p}
          scale={d.s}
        >
          <lineSegments geometry={edges[d.g]}>
            <lineBasicMaterial color={d.color} transparent opacity={d.o} depthWrite={false} />
          </lineSegments>
          <mesh geometry={geos[d.g]}>
            <meshBasicMaterial color={d.color} transparent opacity={0.035} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
    </>
  );
}

/** Rig: the camera glides down through the world as the page scrolls. */
function Rig() {
  useFrame((s, rawDt) => {
    const dt = clampDt(rawDt);
    const cam = s.camera;
    const targetY = -(scroll.y / Math.max(1, scroll.vh)) * UNITS_PER_SCREEN;
    cam.position.y = damp(cam.position.y, targetY, 8, dt);
    cam.position.x = damp(cam.position.x, mouse.sx * 0.9, 3, dt);
    cam.rotation.y = damp(cam.rotation.y, -mouse.sx * 0.05, 3, dt);
    cam.rotation.x = damp(cam.rotation.x, mouse.sy * 0.03, 3, dt);
  });
  return null;
}

export default function Background() {
  return (
    <>
      <Rig />
      <Dust />
      <Shapes />
    </>
  );
}
