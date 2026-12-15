import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

const PARTICLE_COUNT = 14;

/**
 * Generates a soft circular plasma glow map with zero sharp edges or square artifacts.
 */
function createCoreGlowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  grad.addColorStop(0, 'rgba(255, 224, 180, 1)');
  grad.addColorStop(0.22, 'rgba(255, 96, 36, 0.88)');
  grad.addColorStop(0.55, 'rgba(218, 28, 18, 0.34)');
  grad.addColorStop(1, 'rgba(120, 8, 4, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * EnergyCore — Crimson-orange incandescent core contained inside CentralMetalAssembly.
 * Modulates internal PointLight intensity, plasma halo breathe, and constrained micro sparks
 * in direct proportion to live rotor kinetic activity.
 */
export default function EnergyCore({ physicsRef, reducedMotion = false }) {
  const lightRef = useRef(null);
  const haloRef = useRef(null);
  const embersRef = useRef(null);

  const glowTex = useMemo(() => {
    if (typeof document === 'undefined') return null;
    return createCoreGlowTexture();
  }, []);

  const emberSeed = useMemo(() => {
    const items = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const a = (i / PARTICLE_COUNT) * Math.PI * 2;
      const elevation = ((i * 37) % 100) / 100 - 0.5;
      items.push({
        radius: 0.34 + ((i * 23) % 40) * 0.008,
        speed: 0.8 + ((i * 19) % 25) * 0.04,
        phase: a,
        elevAmp: 0.22 + Math.abs(elevation) * 0.32,
        elevFreq: 1.3 + (i % 4) * 0.35,
      });
    }
    return items;
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const coreColorCool = useMemo(() => new THREE.Color('#c81c14'), []);
  const coreColorHot = useMemo(() => new THREE.Color('#ff6a22'), []);
  const scratchColor = useMemo(() => new THREE.Color(), []);

  useEffect(() => {
    return () => {
      glowTex?.dispose();
    };
  }, [glowTex]);

  useFrame((_, delta) => {
    const st = physicsRef.current;
    if (!st) return;

    const activity = THREE.MathUtils.clamp(st.powerLevel, 0.12, 1.0);
    const pulse = reducedMotion ? 0 : Math.sin(st.time * (2.4 + activity * 2.8)) * 0.14;
    const finalEnergy = activity + pulse * activity;

    if (lightRef.current) {
      lightRef.current.intensity = 2.6 + finalEnergy * 6.4;
      scratchColor.copy(coreColorCool).lerp(coreColorHot, finalEnergy);
      lightRef.current.color.copy(scratchColor);
    }

    if (haloRef.current) {
      const s = 0.86 + finalEnergy * 0.44;
      haloRef.current.scale.set(s, s, s);
      haloRef.current.material.opacity = 0.32 + finalEnergy * 0.52;
    }

    if (embersRef.current && !reducedMotion) {
      const t = st.time;
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const p = emberSeed[i];
        const ang = p.phase + t * p.speed * (0.6 + activity * 1.4);
        const r = p.radius * (0.88 + 0.14 * Math.sin(t * 1.7 + i));
        dummy.position.set(
          Math.cos(ang) * r,
          Math.sin(t * p.elevFreq + i) * p.elevAmp,
          Math.sin(ang) * r
        );
        const sc = 0.5 + activity * 0.65;
        dummy.scale.set(sc, sc, sc);
        dummy.updateMatrix();
        embersRef.current.setMatrixAt(i, dummy.matrix);
      }
      embersRef.current.instanceMatrix.needsUpdate = true;
      embersRef.current.material.opacity = 0.25 + activity * 0.65;
    } else if (embersRef.current && reducedMotion) {
      embersRef.current.visible = false;
    }
    void delta;
  });

  return (
    <group position={[0.01, 0, 0.02]}>
      <pointLight
        ref={lightRef}
        color="#ff4818"
        intensity={4.5}
        distance={4.6}
        decay={2}
      />

      {glowTex && (
        <sprite ref={haloRef} scale={[1.05, 1.05, 1.05]}>
          <spriteMaterial
            map={glowTex}
            transparent
            opacity={0.62}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
      )}

      <instancedMesh ref={embersRef} args={[null, null, PARTICLE_COUNT]}>
        <icosahedronGeometry args={[0.022, 0]} />
        <meshBasicMaterial
          color="#ff8a42"
          transparent
          opacity={0.65}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </instancedMesh>
    </group>
  );
}
