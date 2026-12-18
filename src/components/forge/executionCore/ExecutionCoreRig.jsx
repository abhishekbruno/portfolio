import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import ExecutionCoreLighting from './ExecutionCoreLighting';

export const DESKTOP_MODEL_URL = `${import.meta.env.BASE_URL}models/continental_execution_core.glb`;
export const MOBILE_MODEL_URL = `${import.meta.env.BASE_URL}models/continental_execution_core_mobile.glb`;

// Isometric 3/4 resting orientation matching the Continental reference image
const REST_YAW = -Math.PI * 0.25;
const REST_PITCH = 0.04;
const MAX_POINTER_YAW = THREE.MathUtils.degToRad(6.5);
const MAX_POINTER_PITCH = THREE.MathUtils.degToRad(4.5);

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / Math.max(edge1 - edge0, 1e-5));
  return t * t * (3 - 2 * t);
}

/**
 * ExecutionCoreRig — Loads the desktop or mobile Continental Execution Core GLB,
 * clones materials cleanly for reversible scroll-driven state modulation, and executes
 * all 5 mechanical choreography phases plus restrained exhibition pointer tilt.
 */
export default function ExecutionCoreRig({
  modelUrl = DESKTOP_MODEL_URL,
  progressRef,
  pointerRef,
  inViewport = true,
  reducedMotion = false,
  onPhaseChange,
  onModelReady,
}) {
  const gltf = useGLTF(modelUrl);

  const rootGroupRef = useRef(null);
  const pulseRingRef = useRef(null);
  const crystalLightRef = useRef(null);
  const receiverLightRef = useRef(null);
  const animTargetsRef = useRef(null);
  const smoothedProgressRef = useRef(reducedMotion ? 1.0 : 0.0);
  const idleTimeRef = useRef(0);
  const lastPhaseRef = useRef('');

  const { pulseGeo, pulseMat, plinthGeo, plinthMat, plinthTrimGeo, plinthTrimMat } = useMemo(() => {
    const geo = new THREE.TorusGeometry(0.085, 0.011, 12, 32);
    const mat = new THREE.MeshStandardMaterial({
      color: '#a9142c',
      emissive: '#df2238',
      emissiveIntensity: 1.45,
      roughness: 0.22,
      metalness: 0.1,
      transparent: true,
      opacity: 0.88,
      toneMapped: true,
    });
    const pGeo = new THREE.CylinderGeometry(1.56, 1.66, 0.055, 48);
    const pMat = new THREE.MeshStandardMaterial({
      color: '#0c0c10',
      roughness: 0.24,
      metalness: 0.18,
      envMapIntensity: 1.25,
    });
    const tGeo = new THREE.TorusGeometry(1.57, 0.011, 10, 64);
    const tMat = new THREE.MeshStandardMaterial({
      color: '#9b7b52',
      roughness: 0.28,
      metalness: 0.92,
      envMapIntensity: 1.65,
    });
    return { pulseGeo: geo, pulseMat: mat, plinthGeo: pGeo, plinthMat: pMat, plinthTrimGeo: tGeo, plinthTrimMat: tMat };
  }, []);

  const {
    sceneRoot,
    nodes,
    crystalMaterials,
    energyMaterials,
    dialMaterials,
    baseY,
  } = useMemo(() => {
    const clone = gltf.scene.clone(true);
    const clonedMats = [];
    const foundNodes = {};
    const crystalMats = [];
    const energyMats = [];
    const dialMats = [];

    clone.traverse((obj) => {
      if (obj.name) {
        foundNodes[obj.name] = obj;
      }
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        const m = obj.material.clone();
        clonedMats.push(m);
        obj.material = m;

        if (m.name === 'M_CrimsonCrystal') {
          m.color = new THREE.Color('#5a040c');
          m.roughness = 0.12;
          m.envMapIntensity = 1.85;
          m.emissive = new THREE.Color('#960918');
          m.emissiveIntensity = 0.12;
          crystalMats.push(m);
        } else if (m.name === 'M_CrimsonEnergy') {
          m.color = new THREE.Color('#7a0612');
          m.emissive = new THREE.Color('#c1121f');
          m.emissiveIntensity = 0.06;
          energyMats.push(m);
        } else if (m.name === 'M_CalibrationDial') {
          m.envMapIntensity = 1.85;
          m.emissive = new THREE.Color('#9e0f20');
          m.emissiveIntensity = 0.0;
          dialMats.push(m);
        } else if (m.name === 'M_AntiqueBrass' || m.name === 'M_DeckEngraved') {
          m.envMapIntensity = 1.9;
        } else if (m.name === 'M_BrushedSilver') {
          m.envMapIntensity = 2.0;
        } else if (m.name === 'M_BlackenedSteel' || m.name === 'M_Gunmetal') {
          m.envMapIntensity = 1.65;
        }
      }
    });

    const recordedBaseY = {
      L01_Concept: foundNodes.L01_Concept?.position.y ?? 1.12,
      L02_Architecture: foundNodes.L02_Architecture?.position.y ?? 0.42,
      L03_Execution: foundNodes.L03_Execution?.position.y ?? -0.35,
      L04_Validation: foundNodes.L04_Validation?.position.y ?? -1.15,
      Crystal: foundNodes.Crystal?.position.y ?? 0.34,
      Pistons: foundNodes.Pistons?.position.z ?? 0.0,
    };

    clone.userData.__clonedMats = clonedMats;
    return {
      sceneRoot: clone,
      nodes: foundNodes,
      crystalMaterials: crystalMats,
      energyMaterials: energyMats,
      dialMaterials: dialMats,
      baseY: recordedBaseY,
    };
  }, [gltf.scene]);

  useEffect(() => {
    animTargetsRef.current = {
      nodes,
      crystalMaterials,
      energyMaterials,
      dialMaterials,
      baseY,
      pulseMat,
    };
    onModelReady?.();
    return () => {
      animTargetsRef.current = null;
      const mats = sceneRoot.userData.__clonedMats || [];
      mats.forEach((m) => m.dispose());
    };
  }, [sceneRoot, nodes, crystalMaterials, energyMaterials, dialMaterials, baseY, pulseMat, onModelReady]);

  useEffect(() => {
    return () => {
      pulseGeo.dispose();
      pulseMat.dispose();
      plinthGeo.dispose();
      plinthMat.dispose();
      plinthTrimGeo.dispose();
      plinthTrimMat.dispose();
    };
  }, [pulseGeo, pulseMat, plinthGeo, plinthMat, plinthTrimGeo, plinthTrimMat]);

  useFrame((_, delta) => {
    const targets = animTargetsRef.current;
    if (!targets) return;

    const {
      nodes: tNodes,
      crystalMaterials: tCrystalMats,
      energyMaterials: tEnergyMats,
      dialMaterials: tDialMats,
      baseY: tBaseY,
      pulseMat: tPulseMat,
    } = targets;

    const dt = Math.min(delta, 0.05);
    const targetP = reducedMotion ? 1.0 : clamp01(progressRef?.current ?? 0.0);

    // Smoothly damp scroll progress so rapid wheel jumps feel heavy and mechanically damped
    if (reducedMotion) {
      smoothedProgressRef.current = 1.0;
    } else {
      const damp = 1.0 - Math.exp(-7.5 * dt);
      smoothedProgressRef.current += (targetP - smoothedProgressRef.current) * damp;
    }

    const p = smoothedProgressRef.current;

    // Report active operational phase label cleanly without spamming React state
    let phaseKey = 'PHASE A // DORMANT';
    if (p >= 0.84) phaseKey = 'PHASE E // VALIDATED';
    else if (p >= 0.58) phaseKey = 'PHASE D // EXECUTION';
    else if (p >= 0.34) phaseKey = 'PHASE C // ARCHITECTURE';
    else if (p >= 0.12) phaseKey = 'PHASE B // DISCOVERY';

    if (phaseKey !== lastPhaseRef.current) {
      lastPhaseRef.current = phaseKey;
      onPhaseChange?.(phaseKey);
    }

    if (!reducedMotion && inViewport && p > 0.14) {
      idleTimeRef.current += dt;
    }
    const tIdle = idleTimeRef.current;

    // ─── PHASE A -> B: Maintain exploded visibility with restrained reversible settle ───
    const settleT = smoothstep(0.05, 0.42, p);
    const suspendOffset = 1.0 - settleT;
    if (tNodes.L01_Concept) tNodes.L01_Concept.position.y = tBaseY.L01_Concept + suspendOffset * 0.12;
    if (tNodes.L02_Architecture) tNodes.L02_Architecture.position.y = tBaseY.L02_Architecture + suspendOffset * 0.04;
    if (tNodes.L03_Execution) tNodes.L03_Execution.position.y = tBaseY.L03_Execution - suspendOffset * 0.04;
    if (tNodes.L04_Validation) tNodes.L04_Validation.position.y = tBaseY.L04_Validation - suspendOffset * 0.12;

    // ─── PHASE B: Crystal ignition & slow rotation inside containment cage ───
    const crystalWake = smoothstep(0.12, 0.34, p);
    const validationPulse = smoothstep(0.84, 0.96, p) * Math.sin(clamp01((p - 0.84) / 0.16) * Math.PI) * 0.65;
    const subtleBreath = reducedMotion ? 0.0 : Math.sin(tIdle * 2.1) * 0.16 * crystalWake;
    if (tNodes.Crystal) {
      tNodes.Crystal.rotation.y = p * Math.PI * 1.4 + tIdle * 0.26 * crystalWake;
      tNodes.Crystal.position.y = tBaseY.Crystal + (reducedMotion ? 0 : Math.sin(tIdle * 1.6) * 0.014 * crystalWake);
    }

    // ─── PHASE C: Architecture Locking & Energy Channel Illumination ───
    const archLock = smoothstep(0.32, 0.58, p);
    if (tNodes.LockingMechanisms) {
      tNodes.LockingMechanisms.rotation.y = (1.0 - archLock) * 0.14;
      const lockScale = 0.985 + archLock * 0.015;
      tNodes.LockingMechanisms.scale.set(lockScale, 1.0, lockScale);
    }

    // ─── PHASE D: Execution Mechanism (Gears + Pistons + Downward Energy) ───
    const execDrive = smoothstep(0.54, 0.86, p);
    const gearAngle = execDrive * Math.PI * 1.65 + (p > 0.72 ? tIdle * 0.34 : 0.0);
    if (tNodes.PrimaryGear) {
      tNodes.PrimaryGear.rotation.y = gearAngle;
    }
    if (tNodes.SecondaryGears) {
      tNodes.SecondaryGears.rotation.y = -gearAngle * 0.06;
    }
    if (tNodes.Pistons) {
      const stroke = Math.sin(execDrive * Math.PI * 3.0 + (p > 0.72 ? tIdle * 1.4 : 0.0)) * 0.032 * execDrive;
      tNodes.Pistons.position.z = tBaseY.Pistons + stroke;
    }

    // ─── Traveling Crimson Energy Pulse Ring along central conduit (L01 -> L04) ───
    if (pulseRingRef.current) {
      const showPulse = !reducedMotion && p >= 0.34;
      pulseRingRef.current.visible = showPulse;
      if (showPulse) {
        const scrollFlow = clamp01((p - 0.34) / 0.56);
        const idleCycle = p >= 0.76 ? (tIdle * 0.42) % 1.0 : 0.0;
        const flowT = (scrollFlow + idleCycle) % 1.0;
        pulseRingRef.current.position.y = 1.35 - flowT * 2.4;
        const pulseFade = Math.sin(flowT * Math.PI);
        const scaleR = 0.82 + pulseFade * 0.35;
        pulseRingRef.current.scale.set(scaleR, scaleR, 1);
        tPulseMat.opacity = 0.25 + pulseFade * 0.7;
      }
    }

    // ─── PHASE E: Validation Ring Alignment & Receiver Sync ───
    const valAlign = smoothstep(0.80, 1.0, p);
    if (tNodes.CalibrationRings) {
      tNodes.CalibrationRings.rotation.y = (1.0 - valAlign) * 0.42;
    }

    // ─── Synchronized Restrained Crimson Accent & Local Point Lights (~15-25% ratio) ───
    const crystalGlow = 0.08 + crystalWake * 0.72 + validationPulse * 0.35 + subtleBreath * 0.45;
    const channelGlow = 0.04 + archLock * 0.92 + execDrive * 0.25 + validationPulse * 0.35 + subtleBreath * 0.4;
    const dialGlow = valAlign * (0.85 + validationPulse * 0.45 + subtleBreath * 0.35);

    for (let i = 0; i < tCrystalMats.length; i++) {
      tCrystalMats[i].emissiveIntensity = crystalGlow;
    }
    for (let i = 0; i < tEnergyMats.length; i++) {
      tEnergyMats[i].emissiveIntensity = channelGlow;
    }
    for (let i = 0; i < tDialMats.length; i++) {
      tDialMats[i].emissiveIntensity = dialGlow;
    }

    if (crystalLightRef.current) {
      crystalLightRef.current.intensity = crystalWake * (0.95 + subtleBreath * 0.5 + validationPulse * 0.4);
    }
    if (receiverLightRef.current) {
      receiverLightRef.current.intensity = valAlign * (1.15 + validationPulse * 0.45 + subtleBreath * 0.35);
    }

    // ─── Restrained Exhibition Pointer Interaction (±6.5 deg yaw, ±4.5 deg pitch) ───
    if (rootGroupRef.current) {
      const ptr = pointerRef?.current;
      const nx = !reducedMotion && ptr?.active ? THREE.MathUtils.clamp(ptr.x, -1, 1) : 0;
      const ny = !reducedMotion && ptr?.active ? THREE.MathUtils.clamp(ptr.y, -1, 1) : 0;

      const discoveryYaw = (1.0 - crystalWake) * -0.08;
      const targetYaw = REST_YAW + discoveryYaw + nx * MAX_POINTER_YAW;
      const targetPitch = REST_PITCH + ny * MAX_POINTER_PITCH;

      const ptrDamp = 1.0 - Math.exp(-6.0 * dt);
      rootGroupRef.current.rotation.y += (targetYaw - rootGroupRef.current.rotation.y) * ptrDamp;
      rootGroupRef.current.rotation.x += (targetPitch - rootGroupRef.current.rotation.x) * ptrDamp;
    }
  });

  return (
    <>
      <ExecutionCoreLighting progressRef={progressRef} reducedMotion={reducedMotion} />

      <group ref={rootGroupRef} position={[0, 0.22, 0]} rotation={[REST_PITCH, REST_YAW, 0]}>
        <primitive object={sceneRoot} />

        {/* Grounded Dark Nero Marquina Exhibition Plinth with Hairline Antique-Brass Trim */}
        <group position={[0, -1.52, 0]}>
          <mesh geometry={plinthGeo} material={plinthMat} receiveShadow />
          <mesh
            geometry={plinthTrimGeo}
            material={plinthTrimMat}
            position={[0, 0.027, 0]}
            rotation={[Math.PI * 0.5, 0, 0]}
          />
        </group>

        <mesh
          ref={pulseRingRef}
          geometry={pulseGeo}
          material={pulseMat}
          position={[0, 1.35, 0]}
          rotation={[Math.PI * 0.5, 0, 0]}
          visible={false}
        />

        {/* Local Crimson Illumination: L01 Crystal Nucleus & L04 Energy Receiver */}
        <pointLight
          ref={crystalLightRef}
          position={[0, 1.54, 0]}
          intensity={2.2}
          distance={4.2}
          decay={2}
          color="#ff233a"
        />
        <pointLight
          ref={receiverLightRef}
          position={[0, -1.04, 0]}
          intensity={2.4}
          distance={4.0}
          decay={2}
          color="#c1121f"
        />
      </group>
    </>
  );
}
