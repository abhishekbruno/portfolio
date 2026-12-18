import { Suspense } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import ModularEngineRig, { DESKTOP_ENGINE_URL, MOBILE_ENGINE_URL } from './ModularEngineRig';

/**
 * ModularEngineCanvas — Lazily loaded React Three Fiber canvas hosting the
 * Continental Modular Execution Engine in Chamber 03.
 */
export default function ModularEngineCanvas({
  isLowTier = false,
  systemActive = false,
  selectedModuleId = 'core',
  pulseKey = 0,
  resetKey = 0,
  shouldRunLoop = false,
  reducedMotion = false,
  pointerRef,
  onSelectModule,
  onHoverChange,
  onDragChange,
  onModelReady,
  onWebGLFailure,
}) {
  const modelUrl = isLowTier ? MOBILE_ENGINE_URL : DESKTOP_ENGINE_URL;

  return (
    <Canvas
      shadows={!reducedMotion && !isLowTier}
      dpr={reducedMotion ? 1 : isLowTier ? [1, 1.5] : [1, 2]}
      frameloop={shouldRunLoop ? 'always' : 'demand'}
      camera={{ position: [0, 0.80, 4.45], fov: 32, near: 0.1, far: 40 }}
      gl={{
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.24,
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
      className="op-engine-canvas"
    >
      <Suspense fallback={null}>
        <ModularEngineRig
          modelUrl={modelUrl}
          systemActive={systemActive}
          selectedModuleId={selectedModuleId}
          pulseKey={pulseKey}
          resetKey={resetKey}
          reducedMotion={reducedMotion}
          pointerRef={pointerRef}
          onSelectModule={onSelectModule}
          onHoverChange={onHoverChange}
          onDragChange={onDragChange}
          onModelReady={onModelReady}
        />
      </Suspense>
    </Canvas>
  );
}
