import { useCallback, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import MolecularInstrumentLighting from './MolecularInstrumentLighting';
import poseData from './molecularPoseData.json';
import { computeRigidKabsch } from './molecularAlignmentMath';

export const DESKTOP_INSTRUMENT_URL = `${import.meta.env.BASE_URL}models/molecular_alignment_instrument.glb`;
export const MOBILE_INSTRUMENT_URL = `${import.meta.env.BASE_URL}models/molecular_alignment_instrument_mobile.glb`;

const REST_YAW = -0.32;
const REST_PITCH = 0.04;
const YAW_MIN = -Math.PI * 0.95;
const YAW_MAX = Math.PI * 0.95;
const PITCH_MIN = -0.24;
const PITCH_MAX = 0.42;

const CAMERA_TARGETS = {
  exhibit: { pos: new THREE.Vector3(0, 0.34, 0.62), look: new THREE.Vector3(0, 0.115, 0) },
  molecule: { pos: new THREE.Vector3(0.02, 0.24, 0.32), look: new THREE.Vector3(0.005, 0.182, 0) },
  dial: { pos: new THREE.Vector3(0, 0.16, 0.33), look: new THREE.Vector3(0, 0.042, 0.09) },
};

const NODE_LABELS = {
  BaseDial: 'CALIBRATION DIAL · 0°–360° ENGRAVING',
  MarblePedestal: 'HONED VEINED BLACK MARBLE & 1IEP PLATE',
  LinearStageBase: 'BRUSHED STEEL LINEAR RAILS',
  LeadscrewX: 'THREADED X-AXIS LEAD SCREW',
  LeadscrewZ: 'THREADED Z-AXIS LEAD SCREW',
  CarriageXY: 'XY TRANSLATION CARRIAGE',
  KnobFrontDial: 'X-AXIS MICROMETER DIAL',
  KnobLeftY: 'Y-AXIS KNURLED CALIBRATION KNOB',
  KnobRightZ: 'Z-AXIS KNURLED CALIBRATION KNOB',
  KnobSideAux: 'AUXILIARY KNURLED MICROMETER',
  KnobCarriage: 'CARRIAGE LOCKING MICROMETER',
  SupportCore: 'CENTRAL SHAFT & KNURLED LOCKING COLLAR',
  ArmLeft: 'ARTICULATED LEFT SUPPORT ARM & CLAMP',
  ArmRight: 'ARTICULATED RIGHT VERNIER CLAMP',
  MoleculeGoldInst: 'REFERENCE CONFORMATION · ANTIQUE GOLD',
  MoleculeOxbloodInst: 'PREDICTED CONFORMATION · OXBLOOD METAL',
};

function resolveHoverLabel(obj) {
  let curr = obj;
  while (curr) {
    if (curr.name && NODE_LABELS[curr.name]) {
      return NODE_LABELS[curr.name];
    }
    curr = curr.parent;
  }
  return null;
}

function buildBondInstances(bonds) {
  // Expand single bonds + twin parallel double bonds
  const specs = [];
  for (let i = 0; i < bonds.length; i += 1) {
    const [a, b, order] = bonds[i];
    if (order >= 2) {
      specs.push({ a, b, parallel: -1, radius: 0.00122 });
      specs.push({ a, b, parallel: +1, radius: 0.00122 });
    } else {
      specs.push({ a, b, parallel: 0, radius: 0.00168 });
    }
  }
  return specs;
}

/**
 * MolecularInstrumentRig — Loads hierarchical pedestal/stage GLB, mounts GPU-instanced
 * Reference Gold & Predicted Oxblood 1IEP molecules, computes genuine rigid-body
 * Kabsch alignment, and synchronizes 5-phase mechanical actuation & camera inspection.
 */
export default function MolecularInstrumentRig({
  modelUrl = DESKTOP_INSTRUMENT_URL,
  poseMode = 'dual',
  alignmentMix = 0,
  separationScale = 1.0,
  cameraFocus = 'exhibit',
  calibratePulse = 0,
  resetKey = 0,
  scrollProgress = 1,
  useScrollTimeline = false,
  reducedMotion = false,
  pointerRef,
  onHoverChange,
  onDragChange,
  onModelReady,
}) {
  const gltf = useGLTF(modelUrl);
  const { invalidate } = useThree();

  const rootRef = useRef(null);
  const targetsRef = useRef(null);
  const stateRef = useRef({
    poseMode,
    alignmentMix,
    separationScale,
    cameraFocus,
    scrollProgress,
    useScrollTimeline,
    reducedMotion,
  });

  useEffect(() => {
    stateRef.current = {
      poseMode,
      alignmentMix,
      separationScale,
      cameraFocus,
      scrollProgress,
      useScrollTimeline,
      reducedMotion,
    };
    invalidate();
  }, [poseMode, alignmentMix, separationScale, cameraFocus, scrollProgress, useScrollTimeline, reducedMotion, invalidate]);

  const dragRef = useRef({
    dragging: false,
    lastX: 0,
    lastY: 0,
    yaw: REST_YAW,
    pitch: REST_PITCH,
    targetYaw: REST_YAW,
    targetPitch: REST_PITCH,
  });

  const animStateRef = useRef({
    smoothAlign: alignmentMix,
    smoothSep: separationScale,
    calibTimer: 0,
    knobPhase: 0,
    camLook: CAMERA_TARGETS.exhibit.look.clone(),
    clock: 0,
  });

  const lastPulseRef = useRef(calibratePulse);
  useEffect(() => {
    if (calibratePulse !== lastPulseRef.current) {
      lastPulseRef.current = calibratePulse;
      animStateRef.current.calibTimer = 1.4;
      invalidate();
    }
  }, [calibratePulse, invalidate]);

  const lastResetRef = useRef(resetKey);
  useEffect(() => {
    if (resetKey !== lastResetRef.current) {
      lastResetRef.current = resetKey;
      dragRef.current.targetYaw = REST_YAW;
      dragRef.current.targetPitch = REST_PITCH;
      invalidate();
    }
  }, [resetKey, invalidate]);

  // Precompute Kabsch aligned predicted coordinates cleanly from JSON pose coordinates
  const molMath = useMemo(() => {
    const refPts = poseData.reference_positions;
    const predPts = poseData.predicted_positions;
    const kabsch = computeRigidKabsch(predPts, refPts);
    const bondSpecs = buildBondInstances(poseData.bonds);
    return {
      refPts,
      predPts,
      alignedPts: kabsch.aligned,
      bondSpecs,
    };
  }, []);

  // Clone GLB hierarchy + create Three.js InstancedMeshes for Reference Gold & Predicted Oxblood
  const rigData = useMemo(() => {
    const clone = gltf.scene.clone(true);
    const ownedMats = [];
    const ownedGeos = [];
    const named = {};

    clone.traverse((obj) => {
      if (obj.name) named[obj.name] = obj;
      if (!obj.isMesh) return;
      obj.castShadow = true;
      obj.receiveShadow = true;

      const mat = obj.material.clone();
      if (mat.name === 'M_Inst_Marble' || mat.name === 'M_Inst_TopDeck') {
        mat.envMapIntensity = 1.05;
      } else if (mat.name === 'M_Inst_CalibrationDial' || mat.name === 'M_Inst_Nameplate') {
        mat.envMapIntensity = 1.35;
      } else if (mat.name === 'M_Inst_AntiqueBrass' || mat.name === 'M_Inst_KnurledBrass') {
        mat.envMapIntensity = 1.42;
      } else if (mat.name === 'M_Inst_MachinedSteel') {
        mat.envMapIntensity = 1.48;
      } else {
        mat.envMapIntensity = 1.18;
      }
      ownedMats.push(mat);
      obj.material = mat;
    });

    const mount = named.MoleculeMount || clone;

    // Instanced geometries & physical materials
    const atomGeo = new THREE.SphereGeometry(0.00365, 16, 12);
    const bondGeo = new THREE.CylinderGeometry(1, 1, 1, 12, 1, false);
    ownedGeos.push(atomGeo, bondGeo);

    const goldMat = new THREE.MeshStandardMaterial({
      name: 'M_Inst_GoldMolecule_Instanced',
      color: new THREE.Color('#B49A6A'),
      metalness: 0.94,
      roughness: 0.24,
      envMapIntensity: 1.55,
    });
    const oxbloodMat = new THREE.MeshStandardMaterial({
      name: 'M_Inst_OxbloodMolecule_Instanced',
      color: new THREE.Color('#691E26'),
      metalness: 0.56,
      roughness: 0.42,
      envMapIntensity: 0.95,
    });
    ownedMats.push(goldMat, oxbloodMat);

    const nAtoms = molMath.refPts.length;
    const nBonds = molMath.bondSpecs.length;

    const goldAtoms = new THREE.InstancedMesh(atomGeo, goldMat, nAtoms);
    goldAtoms.name = 'MoleculeGoldInst';
    goldAtoms.castShadow = true;
    goldAtoms.receiveShadow = true;

    const goldBonds = new THREE.InstancedMesh(bondGeo, goldMat, nBonds);
    goldBonds.name = 'MoleculeGoldInst';
    goldBonds.castShadow = true;
    goldBonds.receiveShadow = true;

    const oxAtoms = new THREE.InstancedMesh(atomGeo, oxbloodMat, nAtoms);
    oxAtoms.name = 'MoleculeOxbloodInst';
    oxAtoms.castShadow = true;
    oxAtoms.receiveShadow = true;

    const oxBonds = new THREE.InstancedMesh(bondGeo, oxbloodMat, nBonds);
    oxBonds.name = 'MoleculeOxbloodInst';
    oxBonds.castShadow = true;
    oxBonds.receiveShadow = true;

    mount.add(goldAtoms, goldBonds, oxAtoms, oxBonds);

    return {
      sceneRoot: clone,
      named,
      goldAtoms,
      goldBonds,
      oxAtoms,
      oxBonds,
      ownedMats,
      ownedGeos,
    };
  }, [gltf.scene, molMath]);

  // Temp math objects stored cleanly in ref (zero GC churn & satisfies React Compiler immutability)
  const tmpRef = useRef(null);
  if (tmpRef.current === null) {
    tmpRef.current = {
      v0: new THREE.Vector3(),
      v1: new THREE.Vector3(),
      dir: new THREE.Vector3(),
      mid: new THREE.Vector3(),
      perp: new THREE.Vector3(),
      fwd: new THREE.Vector3(0, 0, 1),
      up: new THREE.Vector3(0, 1, 0),
      q: new THREE.Quaternion(),
      s: new THREE.Vector3(),
      m4: new THREE.Matrix4(),
      interpPts: molMath.refPts.map(() => [0, 0, 0]),
    };
  }

  // Reusable helper to update any InstancedMesh atom/bond set from 3D coordinates
  const applyPointsToInstances = useCallback(
    (pts, atomMesh, bondMesh) => {
      const { v0, v1, dir, mid, perp, fwd, up, q, s, m4 } = tmpRef.current;
      for (let i = 0; i < pts.length; i += 1) {
        v0.set(pts[i][0], pts[i][1], pts[i][2]);
        q.identity();
        s.set(1, 1, 1);
        m4.compose(v0, q, s);
        atomMesh.setMatrixAt(i, m4);
      }
      atomMesh.instanceMatrix.needsUpdate = true;

      for (let j = 0; j < molMath.bondSpecs.length; j += 1) {
        const spec = molMath.bondSpecs[j];
        const pa = pts[spec.a];
        const pb = pts[spec.b];
        v0.set(pa[0], pa[1], pa[2]);
        v1.set(pb[0], pb[1], pb[2]);
        dir.subVectors(v1, v0);
        const len = dir.length();
        if (len < 1e-6) continue;
        dir.divideScalar(len);

        let drawLen = len;
        mid.addVectors(v0, v1).multiplyScalar(0.5);
        if (spec.parallel !== 0) {
          perp.crossVectors(fwd, dir);
          if (perp.lengthSq() < 1e-6) perp.set(0, 1, 0);
          else perp.normalize();
          mid.addScaledVector(perp, spec.parallel * 0.0024);
          drawLen = Math.max(0.002, len - 0.0038);
        }

        q.setFromUnitVectors(up, dir);
        s.set(spec.radius, drawLen, spec.radius);
        m4.compose(mid, q, s);
        bondMesh.setMatrixAt(j, m4);
      }
      bondMesh.instanceMatrix.needsUpdate = true;
    },
    [molMath.bondSpecs]
  );

  // Initialize Reference Gold molecule once & bind refs for useFrame
  useEffect(() => {
    targetsRef.current = rigData;
    applyPointsToInstances(molMath.refPts, rigData.goldAtoms, rigData.goldBonds);
    onModelReady?.();
    return () => {
      targetsRef.current = null;
      rigData.goldAtoms.dispose();
      rigData.goldBonds.dispose();
      rigData.oxAtoms.dispose();
      rigData.oxBonds.dispose();
      rigData.ownedMats.forEach((m) => m.dispose());
      rigData.ownedGeos.forEach((g) => g.dispose());
    };
  }, [applyPointsToInstances, molMath.refPts, onModelReady, rigData]);

  // Pointer drag handlers
  useEffect(() => {
    const onMove = (ev) => {
      const d = dragRef.current;
      if (!d.dragging) return;
      const dx = ev.clientX - d.lastX;
      const dy = ev.clientY - d.lastY;
      d.lastX = ev.clientX;
      d.lastY = ev.clientY;
      d.targetYaw = THREE.MathUtils.clamp(d.targetYaw + dx * 0.006, YAW_MIN, YAW_MAX);
      d.targetPitch = THREE.MathUtils.clamp(d.targetPitch + dy * 0.0045, PITCH_MIN, PITCH_MAX);
      invalidate();
    };
    const onUp = () => {
      if (!dragRef.current.dragging) return;
      dragRef.current.dragging = false;
      onDragChange?.(false);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [invalidate, onDragChange]);

  const handlePointerDown = useCallback(
    (ev) => {
      ev.stopPropagation();
      const d = dragRef.current;
      d.dragging = true;
      d.lastX = ev.clientX;
      d.lastY = ev.clientY;
      onDragChange?.(true);
    },
    [onDragChange]
  );

  const handlePointerMoveHover = useCallback(
    (ev) => {
      if (dragRef.current.dragging) return;
      const lbl = resolveHoverLabel(ev.object);
      onHoverChange?.(lbl);
    },
    [onHoverChange]
  );

  const handlePointerOut = useCallback(() => {
    if (!dragRef.current.dragging) {
      onHoverChange?.(null);
    }
  }, [onHoverChange]);

  // Animation loop: scroll choreography + Kabsch alignment + mechanical shaft/knob/carriage actuation
  useFrame((frameState, delta) => {
    const targets = targetsRef.current;
    const tmp = tmpRef.current;
    if (!targets || !tmp) return;

    const st = stateRef.current;
    const anim = animStateRef.current;
    const drag = dragRef.current;
    const dt = Math.min(delta, 0.05);
    anim.clock += dt;

    let targetAlign = st.alignmentMix;
    let targetSep = st.separationScale;
    let scrollYawOffset = 0;

    if (st.useScrollTimeline) {
      const p = THREE.MathUtils.clamp(st.scrollProgress, 0, 1);
      if (p < 0.40) {
        scrollYawOffset = -0.35 * (1 - p / 0.40);
      } else if (p < 0.62) {
        const sepT = (p - 0.40) / 0.22;
        targetSep = Math.max(targetSep, 1.0 + 0.35 * Math.sin(sepT * Math.PI));
      } else if (p < 0.85) {
        const calT = (p - 0.62) / 0.23;
        targetAlign = Math.max(targetAlign, THREE.MathUtils.smoothstep(calT, 0, 1) * 0.85);
      }
    }

    const k = st.reducedMotion ? 1.0 : 1 - Math.exp(-dt * 6.5);
    anim.smoothAlign += (targetAlign - anim.smoothAlign) * k;
    anim.smoothSep += (targetSep - anim.smoothSep) * k;

    if (anim.calibTimer > 0) {
      anim.calibTimer = Math.max(0, anim.calibTimer - dt);
      anim.knobPhase += dt * 4.5;
    } else if (!st.reducedMotion) {
      anim.knobPhase += dt * 0.15;
    }

    const showRef = st.poseMode !== 'pred';
    const showPred = st.poseMode !== 'ref';
    targets.goldAtoms.visible = showRef;
    targets.goldBonds.visible = showRef;
    targets.oxAtoms.visible = showPred;
    targets.oxBonds.visible = showPred;

    if (showPred) {
      const refPts = molMath.refPts;
      const predPts = molMath.predPts;
      const alignedPts = molMath.alignedPts;
      const out = tmp.interpPts;
      const alignM = THREE.MathUtils.clamp(anim.smoothAlign, 0, 1);
      const sepM = anim.smoothSep;

      for (let i = 0; i < predPts.length; i += 1) {
        const sx = refPts[i][0] + (predPts[i][0] - refPts[i][0]) * sepM;
        const sy = refPts[i][1] + (predPts[i][1] - refPts[i][1]) * sepM;
        const sz = refPts[i][2] + (predPts[i][2] - refPts[i][2]) * sepM;

        out[i][0] = sx + (alignedPts[i][0] - sx) * alignM;
        out[i][1] = sy + (alignedPts[i][1] - sy) * alignM;
        out[i][2] = sz + (alignedPts[i][2] - sz) * alignM;
      }
      applyPointsToInstances(out, targets.oxAtoms, targets.oxBonds);
    }

    const mechPhase = (1 - anim.smoothAlign) * (anim.smoothSep - 0.5) + Math.sin(anim.knobPhase * 0.6) * 0.08;
    const {
      CarriageXY,
      LeadscrewX,
      LeadscrewZ,
      KnobFrontDial,
      KnobLeftY,
      KnobRightZ,
      KnobSideAux,
      KnobCarriage,
      ArmLeft,
      ArmRight,
    } = targets.named;

    const carriageX = (mechPhase - 0.5) * 0.008;
    const carriageZ = Math.sin(anim.knobPhase * 0.4) * 0.0025;
    if (CarriageXY) {
      CarriageXY.position.x = carriageX;
      CarriageXY.position.z = carriageZ;
    }

    const screwSpin = mechPhase * 10.5 + anim.knobPhase;
    if (LeadscrewX) LeadscrewX.rotation.x = screwSpin;
    if (LeadscrewZ) LeadscrewZ.rotation.z = screwSpin * 0.85;
    if (KnobFrontDial) KnobFrontDial.rotation.y = screwSpin * 0.6;
    if (KnobLeftY) KnobLeftY.rotation.z = screwSpin;
    if (KnobRightZ) KnobRightZ.rotation.z = -screwSpin;
    if (KnobSideAux) KnobSideAux.rotation.z = screwSpin * 0.7;
    if (KnobCarriage) KnobCarriage.rotation.z = screwSpin * 1.1;

    const armNod = (1 - anim.smoothAlign) * 0.028;
    if (ArmLeft) ArmLeft.rotation.z = armNod;
    if (ArmRight) ArmRight.rotation.z = -armNod * 0.8;

    const px = pointerRef?.current?.active ? pointerRef.current.x : 0;
    const py = pointerRef?.current?.active ? pointerRef.current.y : 0;
    const idleSpin = st.reducedMotion || drag.dragging ? 0 : Math.sin(anim.clock * 0.28) * 0.06;

    drag.yaw += (drag.targetYaw + scrollYawOffset + px * 0.09 + idleSpin - drag.yaw) * k;
    drag.pitch += (drag.targetPitch + py * 0.055 - drag.pitch) * k;

    if (rootRef.current) {
      rootRef.current.rotation.y = drag.yaw;
      rootRef.current.rotation.x = drag.pitch;
    }

    const preset = CAMERA_TARGETS[st.cameraFocus] || CAMERA_TARGETS.exhibit;
    frameState.camera.position.lerp(preset.pos, k);
    anim.camLook.lerp(preset.look, k);
    frameState.camera.lookAt(anim.camLook);
  });

  // Subtle ambient fade in during 0..20% scroll progress when scroll timeline enabled
  const lightMul = useScrollTimeline ? THREE.MathUtils.lerp(0.35, 1.0, THREE.MathUtils.clamp(scrollProgress / 0.24, 0, 1)) : 1.0;

  return (
    <>
      <MolecularInstrumentLighting reducedMotion={reducedMotion} intensityMul={lightMul} />
      <group
        ref={rootRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMoveHover}
        onPointerOut={handlePointerOut}
      >
        <primitive object={rigData.sceneRoot} />
      </group>
    </>
  );
}
