import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { LAND_B64, LAND_H, LAND_W } from "../lib/landMask";
import { clamp, clampDt, damp, rng, useElementSize } from "./common";
import { mouse } from "../lib/store";
import type { DragState } from "./SkillSphere";

const R = 2;
const HOME = { lat: 26.14, lon: 91.74 }; // Guwahati
const CITIES: [string, number, number][] = [
  ["London", 51.5, -0.12],
  ["New York", 40.7, -74],
  ["Dubai", 25.2, 55.3],
  ["Singapore", 1.35, 103.8],
  ["Tokyo", 35.7, 139.7],
  ["Sydney", -33.9, 151.2],
  ["San Francisco", 37.8, -122.4],
];

function ll(lat: number, lon: number, r = R) {
  const la = THREE.MathUtils.degToRad(lat);
  const lo = THREE.MathUtils.degToRad(lon);
  return new THREE.Vector3(Math.cos(la) * Math.cos(lo) * r, Math.sin(la) * r, -Math.cos(la) * Math.sin(lo) * r);
}

let landBits: Uint8Array | null = null;
function isLand(lat: number, lon: number) {
  if (!landBits) {
    const bin = atob(LAND_B64);
    landBits = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) landBits[i] = bin.charCodeAt(i);
  }
  const x = clamp(Math.floor(((lon + 180) / 360) * LAND_W), 0, LAND_W - 1);
  const y = clamp(Math.floor(((90 - lat) / 180) * LAND_H), 0, LAND_H - 1);
  const i = y * LAND_W + x;
  return (landBits[i >> 3] >> (i & 7)) & 1;
}

const DOT_VERT = /* glsl */ `
  attribute float aSeed;
  uniform float uPx;
  uniform float uTime;
  varying float vA;
  varying float vF;
  void main() {
    vec3 n = normalize(normalMatrix * normalize(position));
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    float tw = 0.85 + 0.15 * sin(uTime * 1.5 + aSeed * 60.0);
    vF = clamp(n.z, 0.0, 1.0);
    vA = step(-0.02, n.z) * (0.3 + 0.7 * smoothstep(0.0, 0.65, n.z)) * tw;
    gl_PointSize = (1.5 + aSeed * 1.2) * uPx * (9.0 / -mv.z) * (0.7 + vF * 0.6);
  }
`;
const DOT_FRAG = /* glsl */ `
  varying float vA;
  varying float vF;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.22, d);
    vec3 col = mix(vec3(0.55, 0.42, 0.2), vec3(1.0, 0.86, 0.55), vF);
    gl_FragColor = vec4(col, a * vA);
  }
`;
const BODY_VERT = /* glsl */ `
  varying vec3 vN;
  void main() {
    vN = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const BODY_FRAG = /* glsl */ `
  varying vec3 vN;
  void main() {
    float f = pow(1.0 - clamp(vN.z, 0.0, 1.0), 2.4);
    vec3 col = mix(vec3(0.035, 0.07, 0.15), vec3(0.2, 0.38, 0.7), f);
    col += vec3(0.05, 0.03, 0.0) * pow(clamp(vN.y * 0.5 + 0.5, 0.0, 1.0), 3.0);
    gl_FragColor = vec4(col, 1.0);
  }
`;
const ATMO_FRAG = /* glsl */ `
  varying vec3 vN;
  void main() {
    float k = clamp(-vN.z / 0.57, 0.0, 1.0);
    float i = pow(k, 2.4);
    vec3 col = mix(vec3(0.35, 0.55, 1.0), vec3(1.0, 0.75, 0.38), 0.35);
    gl_FragColor = vec4(col, 1.0) * i * 0.9;
  }
`;

export default function Globe({
  track,
  drag,
  visible,
}: {
  track: RefObject<HTMLDivElement | null>;
  drag: RefObject<DragState>;
  visible?: RefObject<boolean>;
}) {
  const fit = useRef<THREE.Group>(null!);
  const spin = useRef<THREE.Group>(null!);
  const tilt = useRef<THREE.Group>(null!);
  const dotMat = useRef<THREE.ShaderMaterial>(null!);
  const ripples = useRef<(THREE.Mesh | null)[]>([]);
  const packets = useRef<(THREE.Mesh | null)[]>([]);
  const st = useRef({ off: 0, offX: 0 });
  const sizeRef = useElementSize(track);

  const dots = useMemo(() => {
    const n = 15000;
    const r = rng(4);
    const pos: number[] = [];
    const seed: number[] = [];
    for (let i = 0; i < n; i++) {
      const y = 1 - ((i + 0.5) * 2) / n;
      const rad = Math.sqrt(1 - y * y);
      const th = Math.PI * (1 + Math.sqrt(5)) * i;
      const x = Math.cos(th) * rad;
      const z = Math.sin(th) * rad;
      const lat = THREE.MathUtils.radToDeg(Math.asin(y));
      // inverse of ll(): x = cos(la)cos(lo), z = -cos(la) sin(lo)
      const lon = THREE.MathUtils.radToDeg(Math.atan2(-z, x));
      if (isLand(lat, lon)) {
        pos.push(x * R * 1.002, y * R * 1.002, z * R * 1.002);
        seed.push(r());
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 1));
    return g;
  }, []);

  const grid = useMemo(() => {
    const pts: number[] = [];
    const add = (a: THREE.Vector3, b: THREE.Vector3) => pts.push(a.x, a.y, a.z, b.x, b.y, b.z);
    for (let lat = -60; lat <= 60; lat += 30) {
      for (let k = 0; k < 96; k++) add(ll(lat, (k / 96) * 360, R * 1.004), ll(lat, ((k + 1) / 96) * 360, R * 1.004));
    }
    for (let lon = 0; lon < 360; lon += 30) {
      for (let k = 0; k < 64; k++) add(ll(-90 + (k / 64) * 180, lon, R * 1.004), ll(-90 + ((k + 1) / 64) * 180, lon, R * 1.004));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);

  const home = useMemo(() => ll(HOME.lat, HOME.lon), []);
  const homeQuat = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), home.clone().normalize()), [home]);

  const arcs = useMemo(
    () =>
      CITIES.map(([, lat, lon], i) => {
        const b = ll(lat, lon);
        const mid = home.clone().add(b).multiplyScalar(0.5);
        const dist = home.distanceTo(b);
        mid.setLength(R + 0.35 + dist * 0.28);
        const curve = new THREE.QuadraticBezierCurve3(home, mid, b);
        const pts = curve.getPoints(72);
        const geo = new THREE.BufferGeometry().setFromPoints(pts);
        const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: "#f0c06a", transparent: true, opacity: 0.38, depthWrite: false }));
        return { curve, line, b, off: i / CITIES.length };
      }),
    [home],
  );

  useEffect(
    () => () => {
      dots.dispose();
      grid.dispose();
      arcs.forEach((a) => {
        a.line.geometry.dispose();
        (a.line.material as THREE.Material).dispose();
      });
    },
    [dots, grid, arcs],
  );

  const baseRotY = Math.atan2(-home.x, home.z);
  const v = useMemo(() => new THREE.Vector3(), []);

  useFrame((s, rawDt) => {
    if (visible && !visible.current) return;
    const dt = clampDt(rawDt);
    const t = s.clock.elapsedTime;
    const { w, h } = sizeRef.current;
    if (w && h) {
      const aspect = w / Math.max(1, h);
      const halfH = Math.tan(THREE.MathUtils.degToRad(20)) * 8.6;
      fit.current.scale.setScalar(Math.min(1, (halfH * 0.94) / 2.6, (halfH * aspect * 0.92) / 2.6));
    }
    dotMat.current.uniforms.uTime.value = t;
    dotMat.current.uniforms.uPx.value = s.gl.getPixelRatio();

    const d = drag.current!;
    if (d.down) {
      st.current.off += d.dx * 0.008;
      st.current.offX = clamp(st.current.offX + d.dy * 0.005, -0.7, 0.7);
    } else {
      st.current.off = damp(st.current.off, 0, 0.7, dt);
      st.current.offX = damp(st.current.offX, 0, 1.2, dt);
    }
    d.dx = 0;
    d.dy = 0;
    spin.current.rotation.y = baseRotY + Math.sin(t * 0.22) * 0.5 + st.current.off;
    tilt.current.rotation.x = 0.38 + st.current.offX - mouse.sy * 0.12;
    tilt.current.rotation.y = mouse.sx * 0.18;

    ripples.current.forEach((m, i) => {
      if (!m) return;
      const f = (t * 0.5 + i / 3) % 1;
      m.scale.setScalar(0.3 + f * 2.4);
      (m.material as THREE.MeshBasicMaterial).opacity = (1 - f) * 0.8;
    });
    packets.current.forEach((m, i) => {
      if (!m) return;
      const a = arcs[i];
      const f = (t * 0.22 + a.off) % 1;
      a.curve.getPoint(f, v);
      m.position.copy(v);
      m.visible = true;
      const line = a.line.geometry;
      line.setDrawRange(0, Math.max(2, Math.floor(f * 73)));
    });
  });

  return (
    <group ref={fit}>
      <group ref={tilt}>
        <group ref={spin}>
          <mesh>
            <sphereGeometry args={[R * 0.995, 64, 64]} />
            <shaderMaterial vertexShader={BODY_VERT} fragmentShader={BODY_FRAG} />
          </mesh>
          <lineSegments geometry={grid}>
            <lineBasicMaterial color="#d6a553" transparent opacity={0.1} depthWrite={false} />
          </lineSegments>
          <points geometry={dots}>
            <shaderMaterial
              ref={dotMat}
              vertexShader={DOT_VERT}
              fragmentShader={DOT_FRAG}
              transparent
              depthWrite={false}
              uniforms={{ uPx: { value: 1 }, uTime: { value: 0 } }}
            />
          </points>

          {/* home marker */}
          <group position={home} quaternion={homeQuat}>
            <mesh position={[0, 0.4, 0]}>
              <cylinderGeometry args={[0.012, 0.012, 0.8, 8]} />
              <meshBasicMaterial color="#ffe3a3" toneMapped={false} />
            </mesh>
            <mesh position={[0, 0.82, 0]}>
              <sphereGeometry args={[0.075, 20, 20]} />
              <meshBasicMaterial color="#fff2cf" toneMapped={false} />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.045, 16, 16]} />
              <meshBasicMaterial color="#ffd27a" toneMapped={false} />
            </mesh>
            {[0, 1, 2].map((i) => (
              <mesh
                key={i}
                rotation={[-Math.PI / 2, 0, 0]}
                position={[0, 0.01, 0]}
                ref={(el) => {
                  ripples.current[i] = el;
                }}
              >
                <ringGeometry args={[0.14, 0.17, 48]} />
                <meshBasicMaterial color="#ffd27a" transparent opacity={0.6} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
              </mesh>
            ))}
          </group>

          {arcs.map((a, i) => (
            <group key={i}>
              <primitive object={a.line} />
              <mesh position={a.b}>
                <sphereGeometry args={[0.03, 12, 12]} />
                <meshBasicMaterial color="#f6f4ef" toneMapped={false} />
              </mesh>
              <mesh
                ref={(el) => {
                  packets.current[i] = el;
                }}
              >
                <sphereGeometry args={[0.045, 12, 12]} />
                <meshBasicMaterial color="#fff6dd" toneMapped={false} />
              </mesh>
            </group>
          ))}
        </group>
        {/* atmosphere (does not spin) */}
        <mesh scale={1.22}>
          <sphereGeometry args={[R, 48, 48]} />
          <shaderMaterial
            vertexShader={BODY_VERT}
            fragmentShader={ATMO_FRAG}
            side={THREE.BackSide}
            transparent
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      </group>
    </group>
  );
}
