import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';

/**
 * Generates an isolated dark Continental studio PMREM reflection map:
 * warm champagne softbox key, brushed-silver rim highlight for gear teeth,
 * and subtle crimson ambient bounce — zero external network fetches.
 */
function buildStudioEnvironment(gl) {
  const pmrem = new THREE.PMREMGenerator(gl);
  pmrem.compileEquirectangularShader();

  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#121318');
  bg.addColorStop(0.5, '#07080b');
  bg.addColorStop(1, '#030305');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Warm overhead key softbox (catches chamfered brass rails, cartridge handles & gear faces)
  const keyBox = ctx.createRadialGradient(220, 46, 10, 220, 46, 128);
  keyBox.addColorStop(0, 'rgba(255, 232, 198, 0.96)');
  keyBox.addColorStop(0.4, 'rgba(218, 178, 124, 0.56)');
  keyBox.addColorStop(0.78, 'rgba(92, 70, 44, 0.14)');
  keyBox.addColorStop(1, 'transparent');
  ctx.fillStyle = keyBox;
  ctx.fillRect(0, 0, w, h);

  // Crisp cool-silver vertical rim strip illuminating right-side spur gears & flywheel
  const silverRim = ctx.createLinearGradient(332, 0, 366, 0);
  silverRim.addColorStop(0, 'rgba(214, 226, 244, 0)');
  silverRim.addColorStop(0.5, 'rgba(222, 232, 246, 0.82)');
  silverRim.addColorStop(1, 'rgba(214, 226, 244, 0)');
  ctx.fillStyle = silverRim;
  ctx.fillRect(332, 22, 34, 136);

  // Subtle lower crimson bounce matching chassis vent glow
  const crimsonPool = ctx.createRadialGradient(110, 176, 6, 110, 176, 86);
  crimsonPool.addColorStop(0, 'rgba(193, 18, 31, 0.52)');
  crimsonPool.addColorStop(0.5, 'rgba(120, 0, 0, 0.2)');
  crimsonPool.addColorStop(1, 'transparent');
  ctx.fillStyle = crimsonPool;
  ctx.fillRect(0, 0, w, h);

  const eq = new THREE.CanvasTexture(canvas);
  eq.mapping = THREE.EquirectangularReflectionMapping;
  eq.colorSpace = THREE.SRGBColorSpace;

  const envRT = pmrem.fromEquirectangular(eq);
  eq.dispose();
  pmrem.dispose();
  return envRT;
}

/**
 * ModularEngineLighting — Focused museum-bench light rig carving blackened steel bevels,
 * brushed antique brass cartridges, and exposed spur gears out of darkness.
 */
export default function ModularEngineLighting({ reducedMotion = false }) {
  const { gl } = useThree();
  const envRT = useMemo(() => buildStudioEnvironment(gl), [gl]);

  useEffect(() => {
    return () => {
      envRT.dispose();
    };
  }, [envRT]);

  return (
    <>
      <primitive object={envRT.texture} attach="environment" />

      <ambientLight intensity={0.42} color="#342e32" />

      {/* Primary overhead warm champagne key light */}
      <directionalLight
        position={[3.8, 6.2, 4.6]}
        intensity={3.65}
        color="#ffedd4"
        castShadow={!reducedMotion}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={16}
        shadow-camera-left={-2.4}
        shadow-camera-right={2.4}
        shadow-camera-top={2.2}
        shadow-camera-bottom={-1.8}
        shadow-bias={-0.0005}
      />

      {/* Right-front & rear silver rim lights bringing out exposed spur gears and flywheel bevels */}
      <directionalLight position={[5.2, 2.8, 2.6]} intensity={2.45} color="#dfe8f6" />
      <directionalLight position={[4.6, 3.0, -3.4]} intensity={2.55} color="#dde6f4" />

      {/* Left-front restrained warm brass kicker */}
      <directionalLight position={[-4.2, 2.4, 3.4]} intensity={1.65} color="#f7dbb2" />

      {/* Soft top edge glints for cartridge handles & engraved collars */}
      <pointLight position={[0.4, 3.4, 2.6]} intensity={1.85} distance={11} decay={2} color="#fff2de" />
    </>
  );
}
