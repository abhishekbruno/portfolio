import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';

/**
 * Procedural dark-laboratory studio PMREM environment:
 * Warm amber softbox key, soft overhead strip reflection, cool-silver bevel highlight,
 * and restrained deep crimson rim bounce — zero neon bloom or artificial glow.
 */
function buildLabEnvironment(gl) {
  const pmrem = new THREE.PMREMGenerator(gl);
  pmrem.compileEquirectangularShader();

  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#14151a');
  bg.addColorStop(0.5, '#07080a');
  bg.addColorStop(1, '#030305');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Soft overhead laboratory strip reflection (reveals honed marble veins & linear rails)
  const strip = ctx.createLinearGradient(120, 18, 392, 68);
  strip.addColorStop(0, 'rgba(255, 238, 210, 0.12)');
  strip.addColorStop(0.5, 'rgba(255, 240, 218, 0.92)');
  strip.addColorStop(1, 'rgba(220, 230, 245, 0.16)');
  ctx.fillStyle = strip;
  ctx.fillRect(110, 18, 292, 42);

  // Warm amber softbox key (highlights antique brass rings, knurled knobs & gold molecule)
  const amber = ctx.createRadialGradient(178, 92, 8, 178, 92, 118);
  amber.addColorStop(0, 'rgba(255, 218, 168, 0.92)');
  amber.addColorStop(0.45, 'rgba(196, 152, 92, 0.48)');
  amber.addColorStop(1, 'transparent');
  ctx.fillStyle = amber;
  ctx.fillRect(0, 0, w, h);

  // Cool silver specular edge strip on right
  const silver = ctx.createLinearGradient(340, 0, 378, 0);
  silver.addColorStop(0, 'rgba(210, 224, 242, 0)');
  silver.addColorStop(0.5, 'rgba(226, 236, 248, 0.78)');
  silver.addColorStop(1, 'rgba(210, 224, 242, 0)');
  ctx.fillStyle = silver;
  ctx.fillRect(340, 24, 38, 130);

  // Restrained deep crimson rim accent
  const crimson = ctx.createRadialGradient(96, 170, 6, 96, 170, 82);
  crimson.addColorStop(0, 'rgba(128, 18, 28, 0.46)');
  crimson.addColorStop(0.55, 'rgba(72, 10, 16, 0.14)');
  crimson.addColorStop(1, 'transparent');
  ctx.fillStyle = crimson;
  ctx.fillRect(0, 0, w, h);

  const eq = new THREE.CanvasTexture(canvas);
  eq.mapping = THREE.EquirectangularReflectionMapping;
  eq.colorSpace = THREE.SRGBColorSpace;
  const envRT = pmrem.fromEquirectangular(eq);
  eq.dispose();
  pmrem.dispose();
  return envRT;
}

export default function MolecularInstrumentLighting({ reducedMotion = false, intensityMul = 1.0 }) {
  const { gl } = useThree();
  const envRT = useMemo(() => buildLabEnvironment(gl), [gl]);

  useEffect(() => {
    return () => {
      envRT.dispose();
    };
  }, [envRT]);

  return (
    <>
      <primitive object={envRT.texture} attach="environment" />

      <ambientLight intensity={0.34 * intensityMul} color="#282a30" />

      {/* Warm amber key light */}
      <directionalLight
        position={[-0.75, 1.35, 1.1]}
        intensity={2.95 * intensityMul}
        color="#ffe2ba"
        castShadow={!reducedMotion}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={0.2}
        shadow-camera-far={4.0}
        shadow-camera-left={-0.35}
        shadow-camera-right={0.35}
        shadow-camera-top={0.35}
        shadow-camera-bottom={-0.35}
        shadow-bias={-0.0005}
      />

      {/* Soft overhead directional laboratory strip light */}
      <directionalLight
        position={[0.15, 1.65, 0.35]}
        intensity={1.75 * intensityMul}
        color="#f2f5fc"
      />

      {/* Front neutral fill to illuminate marble veins, engraved axes & nameplate cleanly */}
      <directionalLight
        position={[0.05, 0.42, 1.55]}
        intensity={1.15 * intensityMul}
        color="#e6ecf5"
      />

      {/* Subtle cool silver right edge rim */}
      <pointLight position={[0.95, 0.65, 0.25]} intensity={1.85 * intensityMul} distance={3.5} decay={1.6} color="#dbe8f8" />

      {/* Restrained crimson rim lighting */}
      <pointLight position={[-0.85, 0.72, -0.78]} intensity={1.35 * intensityMul} distance={3.2} decay={1.8} color="#9e1924" />
    </>
  );
}
