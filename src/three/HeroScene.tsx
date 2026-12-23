import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import avatarUrl from "../assets/avatar-fade.webp";
import { flags, hero, intro, mouse, scroll } from "../lib/store";
import { clamp, clampDt, damp, makeLabel, rng, useElementSize, useFontsReady, useViewPointer } from "./common";

const FOV = 40;
const CAM_Z = 10;

/* ------------------------------------------------------------------ */
/* Chaos -> order particle system                                      */
/* ------------------------------------------------------------------ */

const P_VERT = /* glsl */ `
  attribute vec3 aOrder;
  attribute vec3 aColor;
  attribute float aSeed;
  attribute float aSize;
  uniform float uMix;
  uniform float uTime;
  uniform float uPx;
  uniform float uSize;
  uniform float uExplode;
  uniform float uMouseOn;
  uniform vec2 uMouse;
  uniform vec3 uChaosCol;
  varying vec3 vColor;
  varying float vA;
  mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
  void main() {
    float m = clamp(uMix * 1.7 - aSeed * 0.7, 0.0, 1.0);
    m = m * m * (3.0 - 2.0 * m);
    vec3 p = mix(position, aOrder, m);
    float w = 1.0 - m;
    p += w * 0.38 * vec3(sin(uTime * 0.7 + aSeed * 40.0), cos(uTime * 0.6 + aSeed * 31.0), sin(uTime * 0.5 + aSeed * 23.0));
    p.xz = rot(uTime * 0.14) * p.xz;
    p.yz = rot(sin(uTime * 0.2) * 0.18) * p.yz;
    p *= 1.0 + 0.014 * sin(uTime * 1.3 + aSeed * 6.2831) * m;
    vec2 d = p.xy - uMouse;
    float dist = length(d);
    float f = smoothstep(1.5, 0.0, dist) * uMouseOn;
    p.xy += normalize(d + vec2(1e-4)) * f * 0.8;
    p.z += f * 0.7;
    p += normalize(p + vec3(0.001)) * uExplode * (2.0 + aSeed * 8.0);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uSize * uPx * (10.0 / -mv.z) * (1.0 + f * 0.9);
    vColor = mix(uChaosCol, aColor, m) * (1.0 + f * 0.8);
    vA = (0.5 + 0.5 * m) * clamp(1.0 - uExplode * 1.15, 0.0, 1.0);
  }
`;
const P_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vA;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    a = pow(a, 1.35);
    gl_FragColor = vec4(vColor, a * vA);
  }
`;

function buildParticles(n: number) {
  const r = rng(11);
  const chaos = new Float32Array(n * 3);
  const order = new Float32Array(n * 3);
  const color = new Float32Array(n * 3);
  const seed = new Float32Array(n);
  const size = new Float32Array(n);
  const gold = new THREE.Color("#e0b062");
  const ivory = new THREE.Color("#fff3da");
  const ice = new THREE.Color("#8fb4ff");
  const teal = new THREE.Color("#6fd6c8");
  const c = new THREE.Color();
  const v = new THREE.Vector3();
  const e = new THREE.Euler();

  const rings = [
    { R: 1.95, rx: 1.25, rz: 0.15 },
    { R: 2.35, rx: 0.45, rz: 1.0 },
    { R: 2.8, rx: 1.45, rz: -0.65 },
    { R: 3.2, rx: 0.1, rz: -0.35 },
    { R: 3.55, rx: 0.95, rz: 1.45 },
  ];
  const shellN = Math.floor(n * 0.18);
  const ringN = n - shellN;
  const totalR = rings.reduce((a, x) => a + x.R, 0);
  let idx = 0;
  rings.forEach((ring, ri) => {
    const cnt = Math.floor((ringN * ring.R) / totalR);
    e.set(ring.rx, 0, ring.rz);
    for (let k = 0; k < cnt && idx < n; k++, idx++) {
      const t = (k / cnt) * Math.PI * 2 + r() * 0.02;
      const rad = ring.R + (r() - 0.5) * 0.08;
      v.set(Math.cos(t) * rad, Math.sin(t) * rad, (r() - 0.5) * 0.1).applyEuler(e);
      order.set([v.x, v.y, v.z], idx * 3);
      const kc = r();
      c.copy(kc < 0.55 ? gold : kc < 0.82 ? ivory : ri % 2 ? ice : teal);
      color.set([c.r, c.g, c.b], idx * 3);
    }
  });
  // outer fibonacci shell
  const total = n;
  for (let k = 0; idx < total; k++, idx++) {
    const phi = Math.acos(1 - (2 * (k + 0.5)) / shellN);
    const th = Math.PI * (1 + Math.sqrt(5)) * k;
    const R = 3.9;
    order.set([Math.cos(th) * Math.sin(phi) * R, Math.cos(phi) * R, Math.sin(th) * Math.sin(phi) * R], idx * 3);
    c.copy(r() < 0.7 ? ivory : ice).multiplyScalar(0.7);
    color.set([c.r, c.g, c.b], idx * 3);
  }
  for (let i = 0; i < n; i++) {
    // chaos: a lumpy nebula
    const th = r() * Math.PI * 2;
    const ph = Math.acos(2 * r() - 1);
    const rad = 0.4 + Math.pow(r(), 0.7) * 4.6;
    chaos.set([Math.sin(ph) * Math.cos(th) * rad * 1.15, Math.cos(ph) * rad * 0.95, Math.sin(ph) * Math.sin(th) * rad], i * 3);
    seed[i] = r();
    size[i] = 0.55 + Math.pow(r(), 2.2) * 1.5;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(chaos, 3));
  g.setAttribute("aOrder", new THREE.BufferAttribute(order, 3));
  g.setAttribute("aColor", new THREE.BufferAttribute(color, 3));
  g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
  g.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
  return g;
}

function Particles({
  mixRef,
  mouseRef,
  explode,
  visible,
}: {
  mixRef: RefObject<number>;
  mouseRef: RefObject<THREE.Vector3>;
  explode: RefObject<number>;
  visible?: RefObject<boolean>;
}) {
  const mat = useRef<THREE.ShaderMaterial>(null!);
  const geo = useMemo(() => buildParticles(flags.mobile ? 3800 : 7600), []);
  useEffect(() => () => geo.dispose(), [geo]);
  const uniforms = useMemo(
    () => ({
      uMix: { value: 0 },
      uTime: { value: 0 },
      uPx: { value: 1 },
      uSize: { value: 3.4 },
      uExplode: { value: 0 },
      uMouseOn: { value: 0 },
      uMouse: { value: new THREE.Vector2() },
      uChaosCol: { value: new THREE.Color("#ef7a55") },
    }),
    [],
  );
  useFrame((s) => {
    if (visible && !visible.current) return;
    const u = mat.current.uniforms;
    u.uMix.value = mixRef.current!;
    u.uTime.value = s.clock.elapsedTime;
    u.uPx.value = s.gl.getPixelRatio();
    u.uExplode.value = explode.current!;
    u.uMouse.value.set(mouseRef.current!.x, mouseRef.current!.y);
    u.uMouseOn.value = mouseRef.current!.z;
  });
  return (
    <points geometry={geo} frustumCulled={false} renderOrder={1}>
      <shaderMaterial
        ref={mat}
        vertexShader={P_VERT}
        fragmentShader={P_FRAG}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/* ------------------------------------------------------------------ */
/* Avatar with outline + portal glow                                   */
/* ------------------------------------------------------------------ */

const OUT_FRAG = /* glsl */ `
  uniform sampler2D map;
  uniform vec3 uColor;
  uniform float uR;
  uniform float uPulse;
  varying vec2 vUv;
  float A(vec2 uv){
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return 0.0;
    return texture2D(map, uv).a;
  }
  void main(){
    vec2 uv = (vUv - 0.5) * 1.16 + 0.5;
    float a0 = A(uv);
    float m = 0.0;
    for (int i = 0; i < 8; i++) {
      float ang = float(i) / 8.0 * 6.2831853;
      vec2 dir = vec2(cos(ang), sin(ang));
      m = max(m, A(uv + dir * uR));
      m = max(m, A(uv + dir * uR * 0.55));
    }
    float ring = m * (1.0 - smoothstep(0.2, 0.6, a0));
    ring *= smoothstep(0.2, 0.4, uv.y);
    gl_FragColor = vec4(uColor, ring * uPulse);
  }
`;
const SIMPLE_VERT = /* glsl */ `
  varying vec2 vUv;
  void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const GLOW_FRAG = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uIn;
  void main(){
    float d = length(vUv - 0.5) * 2.0;
    float core = pow(smoothstep(1.0, 0.0, d), 2.4) * 0.55;
    float ring = exp(-pow((d - 0.60) * 16.0, 2.0)) * 0.75;
    float ring2 = exp(-pow((d - 0.78 - sin(uTime * 0.6) * 0.01) * 30.0, 2.0)) * 0.35;
    float a = (core + ring + ring2) * uIn;
    vec3 col = mix(vec3(0.84, 0.62, 0.25), vec3(1.0, 0.86, 0.55), ring);
    gl_FragColor = vec4(col, a);
  }
`;

function Avatar({ visible }: { visible?: RefObject<boolean> }) {
  const gl = useThree((s) => s.gl);
  const tex = useTexture(avatarUrl);
  useEffect(() => {
    tex.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = true;
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.needsUpdate = true;
  }, [tex, gl]);
  const outline = useRef<THREE.ShaderMaterial>(null!);
  const glow = useRef<THREE.ShaderMaterial>(null!);
  const W = 3.15;
  const H = W * (937 / 742);
  const uniforms = useMemo(
    () => ({ map: { value: tex }, uColor: { value: new THREE.Color("#e8b865") }, uR: { value: 0.012 }, uPulse: { value: 1 } }),
    [tex],
  );
  const gu = useMemo(() => ({ uTime: { value: 0 }, uIn: { value: 0 } }), []);
  useFrame((s, rawDt) => {
    if (visible && !visible.current) return;
    const dt = clampDt(rawDt);
    const t = s.clock.elapsedTime;
    outline.current.uniforms.uPulse.value = 0.75 + Math.sin(t * 1.6) * 0.2;
    glow.current.uniforms.uTime.value = t;
    glow.current.uniforms.uIn.value = damp(glow.current.uniforms.uIn.value, intro.done ? 1 : 0, 1.4, dt);
  });
  return (
    <group position={[0, -0.5, 0]}>
      <mesh position={[0, 0.5, -0.9]} renderOrder={-3}>
        <planeGeometry args={[8.6, 8.6]} />
        <shaderMaterial
          ref={glow}
          vertexShader={SIMPLE_VERT}
          fragmentShader={GLOW_FRAG}
          uniforms={gu}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh position={[0, 0, -0.04]} renderOrder={-2}>
        <planeGeometry args={[W * 1.16, H * 1.16]} />
        <shaderMaterial
          ref={outline}
          vertexShader={SIMPLE_VERT}
          fragmentShader={OUT_FRAG}
          uniforms={uniforms}
          transparent
          depthWrite={false}
        />
      </mesh>
      <mesh renderOrder={-1}>
        <planeGeometry args={[W, H]} />
        <meshBasicMaterial map={tex} transparent alphaTest={0.03} toneMapped={false} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Orbiting 3D labels                                                  */
/* ------------------------------------------------------------------ */

const CHIPS = ["Operations", "Process", "AI", "Automation", "Data", "Workflow", "Systems"];

function Orbit({ visible }: { visible?: RefObject<boolean> }) {
  const fonts = useFontsReady();
  const refs = useRef<(THREE.Sprite | null)[]>([]);
  const tokens = useRef<(THREE.Mesh | null)[]>([]);
  const labels = useMemo(() => {
    if (!fonts) return [];
    return CHIPS.map((t, i) =>
      makeLabel(t, {
        size: 34,
        color: "#fff6e0",
        bg: "rgba(14,24,44,0.88)",
        border: i % 3 === 0 ? "rgba(111,214,200,0.9)" : "rgba(214,165,83,0.9)",
        glow: i % 3 === 0 ? "rgba(111,214,200,0.55)" : "rgba(214,165,83,0.55)",
        padX: 30,
        padY: 14,
      }),
    );
  }, [fonts]);
  useEffect(() => () => labels.forEach((l) => l.texture.dispose()), [labels]);

  const R = 3.05;
  useFrame((s) => {
    if (visible && !visible.current) return;
    const t = s.clock.elapsedTime * 0.32;
    refs.current.forEach((sp, i) => {
      if (!sp) return;
      const a = t + (i / CHIPS.length) * Math.PI * 2;
      sp.position.set(Math.cos(a) * R, Math.sin(a * 2) * 0.12, Math.sin(a) * R * 0.8);
      const front = (Math.sin(a) + 1) / 2;
      (sp.material as THREE.SpriteMaterial).opacity = 0.55 + front * 0.45;
    });
    tokens.current.forEach((m, i) => {
      if (!m) return;
      const a = -t * 1.6 + i * Math.PI;
      m.position.set(Math.cos(a) * R, 0, Math.sin(a) * R * 0.8);
    });
  });

  return (
    <group rotation={[0.42, 0, 0.16]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.8, 1]} renderOrder={2}>
        <torusGeometry args={[R, 0.006, 6, 160]} />
        <meshBasicMaterial color="#d6a553" transparent opacity={0.45} />
      </mesh>
      {[0, 1].map((i) => (
        <mesh
          key={i}
          ref={(el) => {
            tokens.current[i] = el;
          }}
          renderOrder={2}
        >
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshBasicMaterial color="#fff0c8" toneMapped={false} />
        </mesh>
      ))}
      {labels.map((l, i) => (
        <sprite
          key={i}
          renderOrder={3}
          scale={[0.5 * l.aspect, 0.5, 1]}
          ref={(el) => {
            refs.current[i] = el;
          }}
        >
          <spriteMaterial map={l.texture} transparent depthWrite={false} toneMapped={false} />
        </sprite>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Composition                                                         */
/* ------------------------------------------------------------------ */

export default function HeroScene({ track, visible }: { track: RefObject<HTMLDivElement | null>; visible?: RefObject<boolean> }) {
  const root = useRef<THREE.Group>(null!);
  const tilt = useRef<THREE.Group>(null!);
  const mixRef = useRef(0);
  const explode = useRef(0);
  const mouseRef = useRef(new THREE.Vector3());
  const vp = useViewPointer(track, visible);
  const sizeRef = useElementSize(track);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame((s, rawDt) => {
    if (visible && !visible.current) return;
    const dt = clampDt(rawDt);
    const { w, h } = sizeRef.current;
    if (!w || !h) return;
    const aspect = w / Math.max(1, h);
    const halfH = Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * CAM_Z;
    const halfW = halfH * aspect;
    const wide = aspect > 1.25;
    const px = wide ? halfW * 0.5 : 0;
    const scale = wide ? Math.min(halfH / 3.95, (halfW - px) / 3.9) : Math.min(halfH / 3.85, (halfW * 0.94) / 3.65);
    root.current.position.x = px;
    root.current.scale.setScalar(scale);

    // choreography: chaos -> order, with an optional manual scramble
    const now = performance.now();
    const sinceScramble = hero.scrambleAt > 0 ? now - hero.scrambleAt : 1e9;
    const sinceIntro = intro.done ? now - intro.t0 : -1;
    let target = 0;
    if (intro.done && sinceIntro > 500 && sinceScramble > 1500) target = 1;
    mixRef.current = damp(mixRef.current, target, target === 0 ? 5 : 1.1, dt);

    explode.current = clamp(scroll.y / (scroll.vh * 0.95), 0, 1);
    explode.current = explode.current * explode.current;

    // pointer -> local space of the particle system
    tmp.set(vp.current.x * halfW, vp.current.y * halfH, 0);
    mouseRef.current.x = (tmp.x - root.current.position.x) / scale;
    mouseRef.current.y = (tmp.y - root.current.position.y) / scale;
    mouseRef.current.z = damp(mouseRef.current.z, vp.current.inside ? 1 : 0, 6, dt);

    // parallax tilt
    tilt.current.rotation.y = damp(tilt.current.rotation.y, mouse.sx * 0.3 + vp.current.sx * 0.08, 3, dt);
    tilt.current.rotation.x = damp(tilt.current.rotation.x, -mouse.sy * 0.14, 3, dt);
    tilt.current.position.y = Math.sin(s.clock.elapsedTime * 0.8) * 0.07;
  });

  return (
    <group ref={root}>
      <group ref={tilt}>
        <Avatar visible={visible} />
        <Particles mixRef={mixRef} mouseRef={mouseRef} explode={explode} visible={visible} />
        <Orbit visible={visible} />
      </group>
    </group>
  );
}
