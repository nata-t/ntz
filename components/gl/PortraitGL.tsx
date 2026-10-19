"use client";

import { Component, useEffect, useMemo, useRef, type ReactNode, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { fragmentShader, vertexShader } from "./portrait-shader";

export type PortraitState = {
  /** Scan line, CSS px from the hero's top. */
  line: number;
  /** Intro print progress, 0..1. */
  print: number;
  /** Photo box in hero CSS px. */
  photo: { x: number; y: number; w: number; h: number };
  /** Set by the canvas: request one frame. */
  invalidate: () => void;
};

// sRGB 0..1 straight from the design tokens. The shader writes these
// values as-is (no color management, no tone mapping).
const INK: [number, number, number] = [0x17 / 255, 0x16 / 255, 0x14 / 255];
const SYS: [number, number, number] = [0x0f / 255, 0x0f / 255, 0x0e / 255];
const SYS_INK: [number, number, number] = [0xec / 255, 0xe6 / 255, 0xd9 / 255];

export default function PortraitGL({ state, onReady }: { state: RefObject<PortraitState>; onReady: () => void }) {
  return (
    <GLBoundary>
      <Canvas
        flat
        linear
        frameloop="demand"
        dpr={[1, 1.75]}
        gl={{ antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: "high-performance" }}
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        aria-hidden
      >
        <ScanPlane state={state} onReady={onReady} />
      </Canvas>
    </GLBoundary>
  );
}

function ScanPlane({ state: stateRef, onReady }: { state: RefObject<PortraitState>; onReady: () => void }) {
  const invalidate = useThree((s) => s.invalidate);
  const mesh = useRef<THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>>(null);

  // Material parameters; the material itself is owned (and disposed) by the
  // scene graph, and its uniforms are written through the mesh each frame.
  const params = useMemo(
    () =>
      ({
        vertexShader,
        fragmentShader,
        depthTest: false,
        depthWrite: false,
        blending: THREE.NoBlending,
        uniforms: {
          uTex: { value: null },
          uTexSize: { value: new THREE.Vector2(1, 1) },
          uRes: { value: new THREE.Vector2(1, 1) },
          uDpr: { value: 1 },
          uPhoto: { value: new THREE.Vector4(0, 0, 1, 1) },
          uLine: { value: -1 },
          uPrint: { value: 1 },
          uBand: { value: 72 },
          uCell: { value: 6 },
          uPix: { value: 3 },
          uInk: { value: new THREE.Vector3(...INK) },
          uSys: { value: new THREE.Vector3(...SYS) },
          uSysInk: { value: new THREE.Vector3(...SYS_INK) },
        },
      }) satisfies THREE.ShaderMaterialParameters,
    [],
  );

  useEffect(() => {
    const material = mesh.current!.material;
    const state = stateRef.current;
    state.invalidate = invalidate;
    let disposed = false;
    const loader = new THREE.TextureLoader();
    loader.load("/portrait/source.webp", (tex) => {
      if (disposed) {
        tex.dispose();
        return;
      }
      // Data, not color: no sRGB decode. Mips let each halftone cell and
      // dither pixel read a prefiltered average instead of one texel.
      tex.colorSpace = THREE.NoColorSpace;
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.flipY = true;
      material.uniforms.uTex!.value = tex;
      material.uniforms.uTexSize!.value.set(tex.image.width, tex.image.height);
      invalidate();
      requestAnimationFrame(() => requestAnimationFrame(onReady));
    });
    return () => {
      disposed = true;
      state.invalidate = () => {};
      (material.uniforms.uTex!.value as THREE.Texture | null)?.dispose();
    };
  }, [invalidate, onReady, stateRef]);

  useFrame(({ size, viewport }) => {
    if (!mesh.current) return;
    const u = mesh.current.material.uniforms;
    const state = stateRef.current;
    u.uRes!.value.set(size.width, size.height);
    u.uDpr!.value = viewport.dpr;
    u.uPhoto!.value.set(state.photo.x, state.photo.y, state.photo.w, state.photo.h);
    u.uLine!.value = state.line;
    u.uPrint!.value = state.print;
    // Scale the screen with the photo so the print reads the same at any size.
    u.uCell!.value = Math.max(4.5, state.photo.h / 120);
    u.uPix!.value = Math.max(2.5, Math.round(state.photo.h / 230));
  });

  return (
    <mesh ref={mesh} frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial args={[params]} />
    </mesh>
  );
}

// If WebGL dies mid-session the DOM fallback images are still underneath.
class GLBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
