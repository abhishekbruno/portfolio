import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';

/**
 * Builds a rich Continental Sanctum studio PMREM reflection environment:
 * broad warm champagne overhead key softbox, dual cool brushed-silver flank strips,
 * warm antique-brass horizon reflection band, and restrained crimson lower bounce.
 */
function buildContinentalStudioEnv(gl) {
  const pmrem = new THREE.PMREMGenerator(gl);
  pmrem.compileEquirectangularShader();

  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Architectural gallery vertical tone (#15171e -> #090a0e -> #040406)
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#181a22');
  bg.addColorStop(0.45, '#0b0c10');
  bg.addColorStop(1, '#040406');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Broad warm champagne-white key softbox (front-left overhead reflection catch)
  const overhead = ctx.createRadialGradient(340, 88, 16, 340, 88, 250);
  overhead.addColorStop(0, 'rgba(255, 242, 218, 0.98)');
  overhead.addColorStop(0.35, 'rgba(228, 192, 142, 0.68)');
  overhead.addColorStop(0.75, 'rgba(116, 88, 56, 0.18)');
  overhead.addColorStop(1, 'transparent');
  ctx.fillStyle = overhead;
  ctx.fillRect(0, 0, w, h);

  // Dual crisp cool-silver specular strips for bevelled blackened-steel edges
  for (const sx of [680, 150]) {
    const strip = ctx.createLinearGradient(sx, 0, sx + 52, 0);
    strip.addColorStop(0, 'rgba(220, 232, 248, 0)');
    strip.addColorStop(0.5, 'rgba(228, 238, 252, 0.84)');
    strip.addColorStop(1, 'rgba(220, 232, 248, 0)');
    ctx.fillStyle = strip;
    ctx.fillRect(sx, 50, 52, 260);
  }

  // Soft warm antique-brass horizon reflection band catching horizontal deck plates
  const brassBand = ctx.createLinearGradient(0, 210, 0, 310);
  brassBand.addColorStop(0, 'rgba(181, 155, 125, 0)');
  brassBand.addColorStop(0.5, 'rgba(181, 155, 125, 0.34)');
  brassBand.addColorStop(1, 'rgba(181, 155, 125, 0)');
  ctx.fillStyle = brassBand;
  ctx.fillRect(0, 210, w, 100);

  // Restrained crimson Sanctum wall bounce
  const crimsonBounce = ctx.createRadialGradient(840, 330, 12, 840, 330, 150);
  crimsonBounce.addColorStop(0, 'rgba(169, 20, 44, 0.38)');
  crimsonBounce.addColorStop(0.55, 'rgba(120, 0, 0, 0.12)');
  crimsonBounce.addColorStop(1, 'transparent');
  ctx.fillStyle = crimsonBounce;
  ctx.fillRect(0, 0, w, h);

  const equirect = new THREE.CanvasTexture(canvas);
  equirect.mapping = THREE.EquirectangularReflectionMapping;
  equirect.colorSpace = THREE.SRGBColorSpace;

  const envRT = pmrem.fromEquirectangular(equirect);
  equirect.dispose();
  pmrem.dispose();
  return envRT;
}

/**
 * ExecutionCoreLighting — Balanced 4-light Continental Sanctum exhibition rig
 * (Key 100% : Fill 35% : Rim 60% : Crimson Accent ~20%), modulated cleanly by scroll discovery.
 */
export default function ExecutionCoreLighting({ progressRef, reducedMotion = false }) {
  const { gl } = useThree();
  const envRT = useMemo(() => buildContinentalStudioEnv(gl), [gl]);

  const ambientRef = useRef(null);
  const keyRef = useRef(null);
  const rimRightRef = useRef(null);
  const rimLeftRef = useRef(null);
  const fillRef = useRef(null);
  const topSheenRef = useRef(null);

  useEffect(() => {
    return () => {
      envRT.dispose();
    };
  }, [envRT]);

  useFrame(() => {
    const p = reducedMotion ? 1.0 : (progressRef?.current ?? 1.0);
    // Phase A (Dormant: 0..0.12) -> Phase B (Discovery: 0.12..0.34) -> Full Sanctum Rig
    const wake = THREE.MathUtils.smoothstep(p, 0.04, 0.34);
    const rimReveal = THREE.MathUtils.smoothstep(p, 0.02, 0.26);

    if (ambientRef.current) {
      ambientRef.current.intensity = 0.14 + wake * 0.22;
    }
    if (keyRef.current) {
      keyRef.current.intensity = 0.45 + wake * 3.15;
    }
    if (fillRef.current) {
      fillRef.current.intensity = 0.20 + wake * 1.10;
    }
    if (rimRightRef.current) {
      rimRightRef.current.intensity = 0.45 + rimReveal * 1.75;
    }
    if (rimLeftRef.current) {
      rimLeftRef.current.intensity = 0.30 + rimReveal * 0.90;
    }
    if (topSheenRef.current) {
      topSheenRef.current.intensity = 0.18 + wake * 0.92;
    }
  });

  return (
    <>
      <primitive object={envRT.texture} attach="environment" />

      <ambientLight ref={ambientRef} intensity={0.36} color="#262830" />

      {/* 1. Primary Key Light (100%): front-left overhead champagne-white softbox */}
      <directionalLight
        ref={keyRef}
        position={[-3.2, 6.2, 4.6]}
        intensity={3.6}
        color="#fff0d8"
        castShadow={!reducedMotion}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={18}
        shadow-camera-left={-2.6}
        shadow-camera-right={2.6}
        shadow-camera-top={2.6}
        shadow-camera-bottom={-2.6}
        shadow-bias={-0.0005}
      />

      {/* 2. Neutral-Cool Fill Light (~35%): front-right shadow detail recovery without flattening */}
      <directionalLight
        ref={fillRef}
        position={[4.6, 2.2, 4.2]}
        intensity={1.3}
        color="#cfdbe8"
      />

      {/* 3. Cool Brushed-Silver Rim Lights (~60%): silhouette separation from dark Sanctum walls */}
      <directionalLight
        ref={rimRightRef}
        position={[4.8, 3.8, -4.8]}
        intensity={2.2}
        color="#e2ecff"
      />
      <directionalLight
        ref={rimLeftRef}
        position={[-4.4, 3.2, -4.6]}
        intensity={1.2}
        color="#d4e0f2"
      />

      {/* 4. Top Exhibition Sheen highlighting engraved bevels, brass arcs & containment cage */}
      <pointLight
        ref={topSheenRef}
        position={[-0.6, 3.8, 2.8]}
        intensity={1.1}
        distance={12}
        decay={2}
        color="#ffefd8"
      />
    </>
  );
}
