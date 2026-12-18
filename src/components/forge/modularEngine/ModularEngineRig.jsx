import { useCallback, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import ModularEngineLighting from './ModularEngineLighting';

export const DESKTOP_ENGINE_URL = `${import.meta.env.BASE_URL}models/continental_modular_engine.glb`;
export const MOBILE_ENGINE_URL = `${import.meta.env.BASE_URL}models/continental_modular_engine_mobile.glb`;

// Hero 3/4 isometric presentation angle matching the Continental specification
const REST_YAW = -0.48;
const REST_PITCH = 0.16;
const YAW_MIN = -0.84;
const YAW_MAX = 0.34;
const PITCH_MIN = -0.02;
const PITCH_MAX = 0.36;

const NODE_TO_MODULE = {
  Cartridge_01_Schema: 'schema',
  Cartridge_02_Harness: 'harness',
  Cartridge_03_CLI: 'cli',
  Cartridge_04_Connector: 'connector',
  CrimsonCoreGlass: 'core',
  CoreSpindle: 'core',
  Gear_Primary: 'cli',
  Gear_Secondary: 'cli',
  Gear_Pinion: 'cli',
  Gear_Flywheel: 'cli',
};

const NODE_LABELS = {
  Cartridge_01_Schema: 'CARTRIDGE 01 · SCHEMA GEN',
  Cartridge_02_Harness: 'CARTRIDGE 02 · TEST HARNESS',
  Cartridge_03_CLI: 'CARTRIDGE 03 · CLI PACKAGING',
  Cartridge_04_Connector: 'CARTRIDGE 04 · SECURE CONNECTOR',
  CrimsonCoreGlass: 'CRIMSON PROCESSING CORE',
  CoreSpindle: 'CRIMSON PROCESSING CORE',
  Gear_Primary: 'EXPOSED TRANSMISSION GEAR TRAIN',
  Gear_Secondary: 'EXPOSED TRANSMISSION GEAR TRAIN',
  Gear_Pinion: 'EXPOSED TRANSMISSION GEAR TRAIN',
  Gear_Flywheel: 'DRIVE FLYWHEEL ASSEMBLY',
};

function resolveInteractiveNode(obj) {
  let curr = obj;
  while (curr) {
    if (curr.name && NODE_TO_MODULE[curr.name]) {
      return curr.name;
    }
    curr = curr.parent;
  }
  return null;
}

/**
 * ModularEngineRig — Loads desktop or mobile Continental Modular Execution Engine GLB,
 * animates coupled gear ratios, rotating crimson core spindle, pulsing emission,
 * interactive removable cartridges, and clamped exhibition drag inspection.
 */
export default function ModularEngineRig({
  modelUrl = DESKTOP_ENGINE_URL,
  systemActive = false,
  selectedModuleId = 'core',
  pulseKey = 0,
  resetKey = 0,
  reducedMotion = false,
  pointerRef,
  onSelectModule,
  onHoverChange,
  onDragChange,
  onModelReady,
}) {
  const gltf = useGLTF(modelUrl);
  const { gl } = useThree();

  const rootRef = useRef(null);
  const coreLightRef = useRef(null);
  const animTargetsRef = useRef(null);
  const dragStateRef = useRef({
    dragging: false,
    movedDist: 0,
    lastX: 0,
    lastY: 0,
    yaw: REST_YAW,
    pitch: REST_PITCH,
    targetYaw: REST_YAW,
    targetPitch: REST_PITCH,
  });

  const motionRef = useRef({
    gearAngle: 0,
    spindleAngle: 0,
    surgeBoost: 0,
    clock: 0,
  });

  const lastPulseRef = useRef(pulseKey);
  useEffect(() => {
    if (pulseKey !== lastPulseRef.current) {
      lastPulseRef.current = pulseKey;
      motionRef.current.surgeBoost = 3.2;
    }
  }, [pulseKey]);

  const lastResetRef = useRef(resetKey);
  useEffect(() => {
    if (resetKey !== lastResetRef.current) {
      lastResetRef.current = resetKey;
      dragStateRef.current.targetYaw = REST_YAW;
      dragStateRef.current.targetPitch = REST_PITCH;
    }
  }, [resetKey]);

  const {
    sceneRoot,
    cartridges,
    gears,
    coreSpindle,
    emissiveMats,
  } = useMemo(() => {
    const clone = gltf.scene.clone(true);
    const clonedMats = [];
    const cartNodes = [];
    const gearMap = {};
    let spindleNode = null;
    const emMats = [];

    const cartOrder = [
      'Cartridge_01_Schema',
      'Cartridge_02_Harness',
      'Cartridge_03_CLI',
      'Cartridge_04_Connector',
    ];

    const named = {};
    clone.traverse((obj) => {
      if (obj.name) named[obj.name] = obj;
      if (!obj.isMesh) return;

      obj.castShadow = true;
      obj.receiveShadow = true;

      let mat = obj.material.clone();
      if (mat.name === 'M_CrimsonGlass') {
        mat.dispose();
        mat = new THREE.MeshPhysicalMaterial({
          name: 'M_CrimsonGlass',
          color: new THREE.Color('#6a0410'),
          roughness: 0.08,
          metalness: 0.04,
          clearcoat: 1.0,
          clearcoatRoughness: 0.06,
          reflectivity: 0.92,
          transparent: true,
          opacity: 0.46,
          depthWrite: false,
          side: THREE.DoubleSide,
          envMapIntensity: 1.6,
        });
        obj.castShadow = false;
        obj.renderOrder = 3;
      } else if (mat.name === 'M_CrimsonCoreEmissive') {
        mat.emissive = new THREE.Color('#df2238');
        mat.emissiveIntensity = 1.65;
        mat.toneMapped = false;
        emMats.push(mat);
      } else if (mat.name === 'M_AntiqueBrass' || mat.name === 'M_EngravedBrass') {
        mat.envMapIntensity = 1.45;
      } else if (mat.name === 'M_BrushedSilver') {
        mat.envMapIntensity = 1.55;
      } else if (mat.name === 'M_BlackenedSteel') {
        mat.envMapIntensity = 1.25;
      } else if (mat.name === 'M_BraidedCable') {
        mat.envMapIntensity = 0.72;
      }

      clonedMats.push(mat);
      obj.material = mat;
    });

    cartOrder.forEach((name, idx) => {
      const node = named[name];
      if (node) {
        cartNodes.push({
          id: ['schema', 'harness', 'cli', 'connector'][idx],
          node,
          baseY: node.position.y,
        });
      }
    });

    gearMap.primary = named.Gear_Primary || null;
    gearMap.secondary = named.Gear_Secondary || null;
    gearMap.pinion = named.Gear_Pinion || null;
    gearMap.flywheel = named.Gear_Flywheel || null;
    spindleNode = named.CoreSpindle || null;

    clone.userData.__clonedMats = clonedMats;
    return {
      sceneRoot: clone,
      cartridges: cartNodes,
      gears: gearMap,
      coreSpindle: spindleNode,
      emissiveMats: emMats,
    };
  }, [gltf.scene]);

  useEffect(() => {
    animTargetsRef.current = {
      cartridges,
      gears,
      coreSpindle,
      emissiveMats,
    };
    onModelReady?.();
    return () => {
      animTargetsRef.current = null;
      const mats = sceneRoot.userData.__clonedMats || [];
      mats.forEach((m) => m.dispose());
    };
  }, [sceneRoot, cartridges, gears, coreSpindle, emissiveMats, onModelReady]);

  // Global pointer-up/move handling so dragging feels effortless even outside mesh silhouette
  useEffect(() => {
    const dom = gl.domElement;
    const handleMove = (ev) => {
      const ds = dragStateRef.current;
      if (!ds.dragging) return;
      const dx = ev.clientX - ds.lastX;
      const dy = ev.clientY - ds.lastY;
      ds.lastX = ev.clientX;
      ds.lastY = ev.clientY;
      ds.movedDist += Math.hypot(dx, dy);
      ds.targetYaw = THREE.MathUtils.clamp(ds.targetYaw + dx * 0.0055, YAW_MIN, YAW_MAX);
      ds.targetPitch = THREE.MathUtils.clamp(ds.targetPitch + dy * 0.004, PITCH_MIN, PITCH_MAX);
    };

    const handleUp = () => {
      if (!dragStateRef.current.dragging) return;
      dragStateRef.current.dragging = false;
      onDragChange?.(false);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerup', handleUp, { passive: true });
    dom.addEventListener('pointerleave', handleUp, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      dom.removeEventListener('pointerleave', handleUp);
    };
  }, [gl, onDragChange]);

  const hoveredNodeRef = useRef(null);

  const handlePointerDown = useCallback(
    (e) => {
      e.stopPropagation();
      const ds = dragStateRef.current;
      ds.dragging = true;
      ds.movedDist = 0;
      ds.lastX = e.clientX;
      ds.lastY = e.clientY;
      onDragChange?.(true);
    },
    [onDragChange]
  );

  const handlePointerMove = useCallback(
    (e) => {
      const hitName = resolveInteractiveNode(e.object);
      if (hitName !== hoveredNodeRef.current) {
        hoveredNodeRef.current = hitName;
        onHoverChange?.(hitName ? NODE_LABELS[hitName] : null);
      }
    },
    [onHoverChange]
  );

  const handlePointerOut = useCallback(() => {
    hoveredNodeRef.current = null;
    onHoverChange?.(null);
  }, [onHoverChange]);

  const handleClick = useCallback(
    (e) => {
      e.stopPropagation();
      if (dragStateRef.current.movedDist > 6) return;
      const hitName = resolveInteractiveNode(e.object);
      if (hitName && NODE_TO_MODULE[hitName]) {
        onSelectModule?.(NODE_TO_MODULE[hitName]);
      }
    },
    [onSelectModule]
  );

  useFrame((_, rawDelta) => {
    const targets = animTargetsRef.current;
    if (!targets) return;

    const {
      cartridges: tCartridges,
      gears: tGears,
      coreSpindle: tSpindle,
      emissiveMats: tEmissiveMats,
    } = targets;

    const dt = Math.min(rawDelta, 0.05);
    const m = motionRef.current;
    const ds = dragStateRef.current;

    if (!reducedMotion) {
      m.clock += dt;
      m.surgeBoost *= Math.exp(-2.4 * dt);
      const gearSpeed = (systemActive ? 1.45 : 0.34) + m.surgeBoost;
      m.gearAngle += gearSpeed * dt;
      m.spindleAngle += (systemActive ? 1.9 : 0.55) * dt;
    }

    // Mechanically coupled spur gear train ratios around local X-axle
    if (tGears.primary) tGears.primary.rotation.x = m.gearAngle;
    if (tGears.secondary) tGears.secondary.rotation.x = -m.gearAngle * (26 / 18);
    if (tGears.pinion) tGears.pinion.rotation.x = -m.gearAngle * (26 / 14);
    if (tGears.flywheel) tGears.flywheel.rotation.x = m.gearAngle;

    if (tSpindle) {
      tSpindle.rotation.x = m.spindleAngle;
    }

    // Removable cartridge lift-out animation (selected cartridge elevates cleanly from slot)
    const liftDamp = 1.0 - Math.exp(-9.0 * dt);
    const hoveredMod = hoveredNodeRef.current ? NODE_TO_MODULE[hoveredNodeRef.current] : null;
    for (let i = 0; i < tCartridges.length; i++) {
      const c = tCartridges[i];
      const isSelected = selectedModuleId === c.id;
      const isHovered = hoveredMod === c.id;
      const targetLift = isSelected ? 0.22 : isHovered ? 0.065 : 0.0;
      const targetY = c.baseY + targetLift;
      c.node.position.y = reducedMotion
        ? targetY
        : c.node.position.y + (targetY - c.node.position.y) * liftDamp;
    }

    // Synchronized Crimson Core emissive pulse & internal PointLight
    const pulseWave = reducedMotion ? 0.0 : Math.sin(m.clock * (systemActive ? 4.2 : 1.9)) * 0.28;
    const coreBonus = selectedModuleId === 'core' ? 0.45 : 0.0;
    const baseEmissive = (systemActive ? 2.15 : 1.18) + coreBonus + pulseWave + m.surgeBoost * 0.42;

    for (let i = 0; i < tEmissiveMats.length; i++) {
      tEmissiveMats[i].emissiveIntensity = baseEmissive;
    }
    if (coreLightRef.current) {
      coreLightRef.current.intensity = (systemActive ? 3.2 : 1.65) + pulseWave * 0.8 + coreBonus;
    }

    // Clamped Exhibition Inspection Orientation + Subtle Pointer Parallax
    if (rootRef.current) {
      const ptr = pointerRef?.current;
      const px = !reducedMotion && !ds.dragging && ptr?.active ? THREE.MathUtils.clamp(ptr.x, -1, 1) * 0.065 : 0;
      const py = !reducedMotion && !ds.dragging && ptr?.active ? THREE.MathUtils.clamp(ptr.y, -1, 1) * 0.04 : 0;

      const damp = 1.0 - Math.exp(-8.5 * dt);
      ds.yaw += (ds.targetYaw + px - ds.yaw) * damp;
      ds.pitch += (ds.targetPitch + py - ds.pitch) * damp;

      rootRef.current.rotation.y = ds.yaw;
      rootRef.current.rotation.x = ds.pitch;
    }
  });

  return (
    <>
      <ModularEngineLighting reducedMotion={reducedMotion} />

      <group
        ref={rootRef}
        position={[-0.02, -0.78, 0]}
        rotation={[REST_PITCH, REST_YAW, 0]}
        scale={1.03}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      >
        <primitive object={sceneRoot} />

        {/* Dynamic crimson glow emitted inside the smoked horizontal glass core */}
        <pointLight
          ref={coreLightRef}
          position={[-0.07, 0.52, 0.36]}
          intensity={2.2}
          distance={3.6}
          decay={2}
          color="#e01a32"
        />
      </group>
    </>
  );
}
