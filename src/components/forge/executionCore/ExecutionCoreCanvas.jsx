import { Suspense, useEffect } from 'react';
import * as THREE from 'three';
import { Canvas, useThree } from '@react-three/fiber';
import ExecutionCoreRig, { DESKTOP_MODEL_URL, MOBILE_MODEL_URL } from './ExecutionCoreRig';

function ScrollInvalidator({ scrollVersion, inViewport }) {
  const { invalidate } = useThree();

  useEffect(() => {
    if (inViewport) {
      invalidate();
    }
  }, [scrollVersion, inViewport, invalidate]);

  return null;
}

/**
 * ExecutionCoreCanvas — Lazily loaded React Three Fiber canvas for the Continental Execution Core.
 */
export default function ExecutionCoreCanvas({
  isLowTier = false,
  progressRef,
  pointerRef,
  scrollVersion = 0,
  shouldRunLoop = false,
  inViewport = true,
  reducedMotion = false,
  onPhaseChange,
  onModelReady,
  onWebGLFailure,
}) {
  const modelUrl = isLowTier ? MOBILE_MODEL_URL : DESKTOP_MODEL_URL;

  return (
    <Canvas
      shadows={!reducedMotion && !isLowTier}
      dpr={reducedMotion ? 1 : isLowTier ? [1, 1.5] : [1, 2]}
      frameloop={shouldRunLoop ? 'always' : 'demand'}
      camera={{ position: [0, 2.95, 6.55], fov: 33, near: 0.1, far: 40 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.18,
      }}
      onCreated={({ gl }) => {
        const canvas = gl.domElement;
        canvas.addEventListener(
          'webglcontextlost',
          (ev) => {
            ev.preventDefault();
            onWebGLFailure?.();
          },
          { once: true }
        );
      }}
      className="op-core-canvas"
    >
      <ScrollInvalidator scrollVersion={scrollVersion} inViewport={inViewport} />
      <Suspense fallback={null}>
        <ExecutionCoreRig
          modelUrl={modelUrl}
          progressRef={progressRef}
          pointerRef={pointerRef}
          inViewport={inViewport}
          reducedMotion={reducedMotion}
          onPhaseChange={onPhaseChange}
          onModelReady={onModelReady}
        />
      </Suspense>
    </Canvas>
  );
}
