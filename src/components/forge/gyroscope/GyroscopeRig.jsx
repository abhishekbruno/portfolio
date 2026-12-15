import { useCallback, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { createPortal, useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import EnergyCore from './EnergyCore';
import GyroscopeLighting from './GyroscopeLighting';
import {
  applyPivotOrientations,
  applyPointerDragTorque,
  createPhysicsState,
  stepGyroscopePhysics,
} from './GimbalController';
import { GYROSCOPE_PARTS } from './gyroscopeStages';

const MODEL_PATH = '/models/living_gyroscope.glb';

useGLTF.preload?.(MODEL_PATH);

/** Maps any picked Three.js mesh up to one of the 4 independent movable parts. */
function resolveMovablePart(obj) {
  let curr = obj;
  while (curr) {
    if (curr.name === 'OuterRing' || curr.name === 'OuterGimbalPivot') return 'outer';
    if (curr.name === 'MiddleRing' || curr.name === 'MiddleGimbalPivot') return 'middle';
    if (curr.name === 'InnerRing' || curr.name === 'InnerGimbalPivot') return 'inner';
    if (curr.name === 'CoreRotor' || curr.name === 'CentralMetalAssembly') return 'rotor';
    curr = curr.parent;
  }
  return null;
}

/** Loads and configures the 9 PIL-authored PBR maps for marble, brass, steel, and glyph bands. */
function createGyroTextureSet() {
  const loader = new THREE.TextureLoader();
  const marbleMap = loader.load('/gyroscope/textures/marble_vein.png');
  marbleMap.colorSpace = THREE.SRGBColorSpace;
  marbleMap.wrapS = marbleMap.wrapT = THREE.RepeatWrapping;

  const marbleBump = loader.load('/gyroscope/textures/marble_bump.png');
  marbleBump.wrapS = marbleBump.wrapT = THREE.RepeatWrapping;

  const laurelCrestMap = loader.load('/gyroscope/textures/laurel_trident.png');
  laurelCrestMap.colorSpace = THREE.SRGBColorSpace;

  const laurelCrestBump = loader.load('/gyroscope/textures/laurel_trident_bump.png');

  const bandDiffuse = loader.load('/gyroscope/textures/band_glyphs_diffuse.png');
  bandDiffuse.colorSpace = THREE.SRGBColorSpace;
  bandDiffuse.wrapS = THREE.RepeatWrapping;

  const bandBump = loader.load('/gyroscope/textures/band_glyphs_bump.png');
  bandBump.wrapS = THREE.RepeatWrapping;

  const brassPatina = loader.load('/gyroscope/textures/brass_patina.png');
  brassPatina.wrapS = brassPatina.wrapT = THREE.RepeatWrapping;
  brassPatina.repeat.set(3, 3);

  const steelGrain = loader.load('/gyroscope/textures/steel_grain.png');
  steelGrain.wrapS = steelGrain.wrapT = THREE.RepeatWrapping;
  steelGrain.repeat.set(2, 2);

  const degreeBump = loader.load('/gyroscope/textures/ring_degree_bump.png');
  degreeBump.wrapS = THREE.RepeatWrapping;

  return {
    marbleMap,
    marbleBump,
    laurelCrestMap,
    laurelCrestBump,
    bandDiffuse,
    bandBump,
    brassPatina,
    steelGrain,
    degreeBump,
  };
}

/**
 * GyroscopeRig — Loads `/models/living_gyroscope.glb`, applies crisp PIL-generated PBR textures,
 * attaches single authoritative gimbal/rotor bearing physics, and mounts EnergyCore + interaction.
 */
export default function GyroscopeRig({
  physicsRef,
  coreActive = false,
  selectedPartId = 'core',
  reducedMotion = false,
  onSelectPart,
  onHoverPart,
  onInteractionChange,
}) {
  const gltf = useGLTF(MODEL_PATH);
  const textures = useMemo(() => createGyroTextureSet(), []);

  useEffect(() => {
    return () => {
      Object.values(textures).forEach((t) => t?.dispose());
    };
  }, [textures]);

  // Clone GLB hierarchy cleanly for isolated instance state + bind crisp PBR textures to named slots
  const { sceneRoot, pivots, coreRotorNode, energyCoreMesh, ringMaterials } = useMemo(() => {
    const clone = gltf.scene.clone(true);
    const clonedMats = [];
    const foundPivots = { outerPivot: null, middlePivot: null, innerPivot: null, coreRotor: null };
    let rotorNode = null;
    let coreMesh = null;
    const matMap = {
      outer: [],
      middle: [],
      inner: [],
      rotor: [],
    };

    clone.traverse((child) => {
      if (child.name === 'OuterGimbalPivot') foundPivots.outerPivot = child;
      if (child.name === 'MiddleGimbalPivot') foundPivots.middlePivot = child;
      if (child.name === 'InnerGimbalPivot') foundPivots.innerPivot = child;
      if (child.name === 'CoreRotor') {
        foundPivots.coreRotor = child;
        rotorNode = child;
      }
      if (child.name === 'EnergyCore') {
        coreMesh = child;
      }

      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        const m = child.material.clone();
        clonedMats.push(m);
        child.material = m;

        const mName = m.name;
        if (mName === 'DarkMarble') {
          m.map = textures.marbleMap;
          m.bumpMap = textures.marbleBump;
          m.bumpScale = 0.014;
          m.roughness = 0.25;
          m.metalness = 0.06;
        } else if (mName === 'PedestalCrest') {
          m.map = textures.laurelCrestMap;
          m.bumpMap = textures.laurelCrestBump;
          m.bumpScale = 0.02;
          m.roughness = 0.28;
          m.metalness = 0.9;
        } else if (mName === 'EngravedBand') {
          m.map = textures.bandDiffuse;
          m.bumpMap = textures.bandBump;
          m.bumpScale = 0.028;
          m.roughnessMap = textures.brassPatina;
          m.roughness = 0.38;
          m.metalness = 0.84;
        } else if (mName === 'EngravedScale') {
          m.bumpMap = textures.degreeBump;
          m.bumpScale = 0.022;
          m.roughnessMap = textures.brassPatina;
          m.roughness = 0.34;
          m.metalness = 0.9;
        } else if (mName === 'AntiqueBrass' || mName === 'KnurledBrass') {
          m.roughnessMap = textures.brassPatina;
          m.bumpMap = textures.brassPatina;
          m.bumpScale = 0.008;
          m.emissive = new THREE.Color('#2a1506');
          m.emissiveIntensity = 0;
        } else if (mName === 'WeatheredBronze') {
          m.roughnessMap = textures.steelGrain;
          m.bumpMap = textures.steelGrain;
          m.bumpScale = 0.012;
          m.emissive = new THREE.Color('#2a1506');
          m.emissiveIntensity = 0;
        } else if (mName === 'BlackenedSteel') {
          m.roughnessMap = textures.steelGrain;
          m.bumpMap = textures.steelGrain;
          m.bumpScale = 0.018;
          m.emissive = new THREE.Color('#300b0c');
          m.emissiveIntensity = 0;
        }

        const ownerPart = resolveMovablePart(child);
        if (ownerPart && child.name !== 'EnergyCore') {
          matMap[ownerPart].push(m);
        }
      }
    });

    clone.userData.__clonedMats = clonedMats;
    return {
      sceneRoot: clone,
      pivots: foundPivots,
      coreRotorNode: rotorNode,
      energyCoreMesh: coreMesh,
      ringMaterials: matMap,
    };
  }, [gltf.scene, textures]);

  const animTargetsRef = useRef(null);
  useEffect(() => {
    animTargetsRef.current = { pivots, energyCoreMesh, ringMaterials };
    return () => {
      animTargetsRef.current = null;
      const mats = sceneRoot.userData.__clonedMats || [];
      mats.forEach((m) => m.dispose());
    };
  }, [sceneRoot, pivots, energyCoreMesh, ringMaterials]);

  const dragRef = useRef({ active: false, part: null, lastX: 0, lastY: 0 });
  const targetStagePitchRef = useRef(0);
  const coreColorCool = useMemo(() => new THREE.Color('#c81c14'), []);
  const coreColorHot = useMemo(() => new THREE.Color('#ff6a22'), []);
  const scratchColor = useMemo(() => new THREE.Color(), []);

  useEffect(() => {
    const partObj = GYROSCOPE_PARTS.find((p) => p.id === selectedPartId);
    if (partObj && physicsRef.current && !physicsRef.current.draggingPart) {
      targetStagePitchRef.current = partObj.targetBeltPitch;
    }
  }, [selectedPartId, physicsRef]);

  useEffect(() => {
    const onMove = (e) => {
      const d = dragRef.current;
      if (!d.active || !d.part || !physicsRef.current) return;
      const dx = e.clientX - d.lastX;
      const dy = e.clientY - d.lastY;
      d.lastX = e.clientX;
      d.lastY = e.clientY;
      applyPointerDragTorque(physicsRef.current, d.part, dx, dy);
    };

    const onUp = () => {
      const d = dragRef.current;
      if (!d.active) return;
      d.active = false;
      d.part = null;
      if (physicsRef.current) {
        physicsRef.current.draggingPart = null;
      }
      onInteractionChange?.(false);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [onInteractionChange, physicsRef]);

  const handlePointerDown = useCallback(
    (e) => {
      e.stopPropagation();
      const part = resolveMovablePart(e.object);
      if (!part || !physicsRef.current) return;
      dragRef.current = {
        active: true,
        part,
        lastX: e.clientX,
        lastY: e.clientY,
      };
      physicsRef.current.draggingPart = part;
      onInteractionChange?.(true);

      if (part === 'rotor') onSelectPart?.('core');
      else if (part === 'outer') onSelectPart?.('schema');
      else if (part === 'middle') onSelectPart?.('cli');
      else if (part === 'inner') onSelectPart?.('connector');
    },
    [onInteractionChange, onSelectPart, physicsRef]
  );

  const handlePointerOver = useCallback(
    (e) => {
      e.stopPropagation();
      const part = resolveMovablePart(e.object);
      if (physicsRef.current) {
        physicsRef.current.hoveredPart = part;
      }
      onHoverPart?.(part);
    },
    [onHoverPart, physicsRef]
  );

  const handlePointerOut = useCallback(() => {
    if (physicsRef.current) {
      physicsRef.current.hoveredPart = null;
    }
    onHoverPart?.(null);
  }, [onHoverPart, physicsRef]);

  useFrame((_, delta) => {
    if (!physicsRef.current) {
      physicsRef.current = createPhysicsState();
    }
    const st = physicsRef.current;
    const targets = animTargetsRef.current;
    if (!targets) return;

    stepGyroscopePhysics(st, delta, { coreActive, reducedMotion });
    applyPivotOrientations(targets.pivots, st);

    // Synchronize EnergyCore mesh emissive luminance cleanly with physics power state
    const activity = THREE.MathUtils.clamp(st.powerLevel, 0.12, 1.0);
    const pulse = reducedMotion ? 0 : Math.sin(st.time * (2.4 + activity * 2.8)) * 0.14;
    const finalEnergy = activity + pulse * activity;
    if (targets.energyCoreMesh?.material) {
      targets.energyCoreMesh.material.emissiveIntensity = 2.0 + finalEnergy * 3.8;
      scratchColor.copy(coreColorCool).lerp(coreColorHot, finalEnergy * 0.9);
      targets.energyCoreMesh.material.emissive.copy(scratchColor);
    }

    const sweepBoost = st.sweepActive ? Math.sin(st.sweepProgress * Math.PI) * 0.24 : 0;
    for (const partKey of ['outer', 'middle', 'inner', 'rotor']) {
      const isLit = st.hoveredPart === partKey || st.draggingPart === partKey;
      const targetEm = (isLit ? 0.16 : 0) + sweepBoost;
      targets.ringMaterials[partKey].forEach((m) => {
        if (!m.emissive) return;
        m.emissiveIntensity += (targetEm - m.emissiveIntensity) * 0.18;
      });
    }
  });

  return (
    <>
      <GyroscopeLighting marbleMap={textures.marbleMap} reducedMotion={reducedMotion} />

      <group position={[0, -2.55, 0]} rotation={[0, -0.14, 0]}>
        <primitive
          object={sceneRoot}
          onPointerDown={handlePointerDown}
          onPointerOver={handlePointerOver}
          onPointerOut={handlePointerOut}
        />
      </group>

      {coreRotorNode &&
        createPortal(
          <EnergyCore physicsRef={physicsRef} reducedMotion={reducedMotion} />,
          coreRotorNode
        )}
    </>
  );
}
