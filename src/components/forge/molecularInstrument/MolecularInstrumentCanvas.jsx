import { Suspense } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import MolecularInstrumentRig, {
  DESKTOP_INSTRUMENT_URL,
  MOBILE_INSTRUMENT_URL,
} from './MolecularInstrumentRig';

/**
 * MolecularInstrumentCanvas — Lazily loaded React Three Fiber canvas hosting the
 * physical 1IEP Dual-Pose Molecular Alignment Instrument in Chamber 04.
 */
export default function MolecularInstrumentCanvas({
  isLowTier = false,
  poseMode = 'dual',
  alignmentMix = 0,
  separationScale = 1.0,
  cameraFocus = 'exhibit',
  calibratePulse = 0,
  resetKey = 0,
  scrollProgress = 1,
  useScrollTimeline = false,
  shouldRunLoop = false,
  reducedMotion = false,
  pointerRef,
  onHoverChange,
  onDragChange,
  onModelReady,
  onWebGLFailure,
}) {
  const modelUrl = isLowTier ? MOBILE_INSTRUMENT_URL : DESKTOP_INSTRUMENT_URL;

  return (
    <Canvas
      shadows={!reducedMotion && !isLowTier}
      dpr={reducedMotion ? 1 : isLowTier ? [1, 1.5] : [1, 2]}
      frameloop={shouldRunLoop ? 'always' : 'demand'}
      camera={{ position: [0, 0.34, 0.62], fov: 26, near: 0.05, far: 8 }}
      gl={{
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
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
      className="inst-3d-canvas"
    >
      <Suspense fallback={null}>
        <MolecularInstrumentRig
          modelUrl={modelUrl}
          poseMode={poseMode}
          alignmentMix={alignmentMix}
          separationScale={separationScale}
          cameraFocus={cameraFocus}
          calibratePulse={calibratePulse}
          resetKey={resetKey}
          scrollProgress={scrollProgress}
          useScrollTimeline={useScrollTimeline}
          reducedMotion={reducedMotion}
          pointerRef={pointerRef}
          onHoverChange={onHoverChange}
          onDragChange={onDragChange}
          onModelReady={onModelReady}
        />
      </Suspense>
    </Canvas>
  );
}
