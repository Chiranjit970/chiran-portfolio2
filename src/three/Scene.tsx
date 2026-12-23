import { Component, type ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { View } from "@react-three/drei";
import Background from "./Background";
import { flags } from "../lib/store";

/** Renders the global background first, then every <View> draws into its scissor box on top. */
function Renderer() {
  useFrame(({ gl, scene, camera, size }) => {
    gl.setScissorTest(false);
    gl.setViewport(0, 0, size.width, size.height);
    gl.autoClear = true;
    gl.render(scene, camera);
  }, 0.5);
  return null;
}

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(e: unknown) {
    console.warn("WebGL scene disabled:", e);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function Scene() {
  const maxDpr = typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 2, flags.mobile ? 2.25 : 2) : 2;
  return (
    <Boundary>
      <Canvas
        className="!fixed inset-0 !z-[1] !h-screen !w-screen"
        style={{ pointerEvents: "none", position: "fixed", inset: 0, zIndex: 1 }}
        dpr={[1, maxDpr]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance", stencil: false }}
        camera={{ position: [0, 0, 10], fov: 50, near: 0.1, far: 200 }}
      >
        <Renderer />
        <Background />
        <View.Port />
      </Canvas>
    </Boundary>
  );
}
