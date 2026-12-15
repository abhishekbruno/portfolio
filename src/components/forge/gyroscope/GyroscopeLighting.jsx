import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';

/**
 * Procedural dark-gallery studio PMREM environment matching our three-light scheme:
 * Warm tungsten front-left key, restrained deep crimson rear-left wall bounce,
 * and cool neutral-silver edge fill without external HDRI dependencies.
 */
function buildGalleryEnvironmentTexture(gl) {
  const pmrem = new THREE.PMREMGenerator(gl);
  pmrem.compileEquirectangularShader();

  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#101218');
  bg.addColorStop(0.55, '#07080c');
  bg.addColorStop(1, '#040406');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Warm tungsten softbox (upper-front-left)
  const warmKey = ctx.createRadialGradient(170, 65, 6, 170, 65, 118);
  warmKey.addColorStop(0, 'rgba(255, 224, 176, 0.96)');
  warmKey.addColorStop(0.32, 'rgba(232, 178, 112, 0.68)');
  warmKey.addColorStop(0.75, 'rgba(130, 88, 44, 0.16)');
  warmKey.addColorStop(1, 'transparent');
  ctx.fillStyle = warmKey;
  ctx.fillRect(0, 0, w, h);

  // Subtle brass strip catch-reflection across bevels
  const strip = ctx.createLinearGradient(255, 0, 292, 0);
  strip.addColorStop(0, 'rgba(255,232,190,0)');
  strip.addColorStop(0.5, 'rgba(255,236,198,0.82)');
  strip.addColorStop(1, 'rgba(255,232,190,0)');
  ctx.fillStyle = strip;
  ctx.fillRect(255, 22, 37, 130);

  // Restrained crimson rear-left architectural edge reflection (matches left outer frame in ref)
  const crimson = ctx.createRadialGradient(428, 148, 8, 428, 148, 108);
  crimson.addColorStop(0, 'rgba(216, 30, 48, 0.85)');
  crimson.addColorStop(0.45, 'rgba(138, 14, 28, 0.34)');
  crimson.addColorStop(1, 'transparent');
  ctx.fillStyle = crimson;
  ctx.fillRect(0, 0, w, h);

  // Neutral silver opposite edge fill
  const rim = ctx.createRadialGradient(360, 74, 8, 360, 74, 96);
  rim.addColorStop(0, 'rgba(216, 228, 245, 0.72)');
  rim.addColorStop(0.55, 'rgba(130, 145, 168, 0.18)');
  rim.addColorStop(1, 'transparent');
  ctx.fillStyle = rim;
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
 * Generates radial edge transparency alpha map for the 3D marble gallery floor disc
 * so it dissolves organically into CSS surroundings with zero visible polygon border.
 */
function createPlinthFadeTexture() {
  const s = 256;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(s / 2, s / 2, s * 0.18, s / 2, s / 2, s * 0.49);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.55, 'rgba(255,255,255,0.68)');
  g.addColorStop(0.84, 'rgba(255,255,255,0.16)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  return new THREE.CanvasTexture(c);
}

/**
 * GyroscopeLighting — Coherent three-light studio setup + shadow-receiving black-marble plinth.
 */
export default function GyroscopeLighting({ marbleMap, reducedMotion = false }) {
  const { gl } = useThree();

  const envRT = useMemo(() => buildGalleryEnvironmentTexture(gl), [gl]);
  const fadeAlpha = useMemo(() => {
    if (typeof document === 'undefined') return null;
    return createPlinthFadeTexture();
  }, []);

  useEffect(() => {
    return () => {
      envRT.dispose();
      fadeAlpha?.dispose();
    };
  }, [envRT, fadeAlpha]);

  return (
    <>
      <primitive object={envRT.texture} attach="environment" />

      {/* Quiet dark studio ambient base */}
      <ambientLight intensity={0.22} color="#cfc4b8" />

      {/* 1. Primary Warm Tungsten Key (Upper Front-Left) */}
      <directionalLight
        position={[-4.2, 7.8, 6.2]}
        intensity={2.95}
        color="#ffe2bd"
        castShadow={!reducedMotion}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={20}
        shadow-camera-left={-3.8}
        shadow-camera-right={3.8}
        shadow-camera-top={6.2}
        shadow-camera-bottom={-1.8}
        shadow-bias={-0.0005}
      />

      {/* 2. Restrained Crimson Rear-Left Rim (catches left outer frame & left base) */}
      <directionalLight position={[-6.2, 2.2, -1.6]} intensity={2.15} color="#be182e" />
      <pointLight position={[-3.4, 2.1, -0.6]} intensity={2.2} distance={7.5} decay={2} color="#b4172b" />

      {/* 3. Neutral Silver Shadow-Side Separation Rim (Upper Right-Rear) */}
      <directionalLight position={[5.6, 3.2, -4.6]} intensity={1.65} color="#becbd9" />

      {/* Soft Front Tungsten Specular Kiss on Engraved Band Glyphs */}
      <pointLight position={[1.4, 3.1, 4.4]} intensity={1.8} distance={8.5} decay={2} color="#ffd7a2" />

      {/* Grounded Physical Black Marble Surface Plinth (`y = 0`) + Silhouette Contact Shadow */}
      <group position={[0, -2.55, 0]}>
        <mesh rotation={[-Math.PI * 0.5, 0, 0]} receiveShadow>
          <circleGeometry args={[5.4, 72]} />
          <meshStandardMaterial
            map={marbleMap || null}
            color={marbleMap ? '#1e1c20' : '#0c0c10'}
            roughness={0.34}
            metalness={0.14}
            transparent
            alphaMap={fadeAlpha || null}
            opacity={0.94}
          />
        </mesh>

        <ContactShadows
          position={[0.14, 0.004, 0.12]}
          opacity={0.86}
          scale={7.6}
          blur={1.75}
          far={4.4}
          resolution={512}
          frames={reducedMotion ? 1 : 2}
          color="#020204"
        />
      </group>
    </>
  );
}
