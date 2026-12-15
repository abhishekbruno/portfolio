import * as THREE from 'three';

const AXIS_X = new THREE.Vector3(1, 0, 0);
const AXIS_Y = new THREE.Vector3(0, 1, 0);
const AXIS_Z = new THREE.Vector3(0, 0, 1);

export const CANONICAL_POSE = {
  outerAngle: 0.24,  // X-axis pitch of wide 5-glyph belt
  middleAngle: -0.56, // Z-axis diagonal cant of slender bronze gimbal
  innerAngle: 0.62,  // Y-axis angle of vertical brass inner gimbal
  rotorAngle: 0.18,  // Y-axis spin of interlocking dark steel blocks
};

/**
 * Creates single authoritative gimbal + rotor physics state.
 * Angular motion uses explicit motor drive torque against viscous bearing damping
 * and soft gyroscopic cross-axis precession coupling.
 */
export function createPhysicsState() {
  return {
    outerAngle: CANONICAL_POSE.outerAngle,
    middleAngle: CANONICAL_POSE.middleAngle,
    innerAngle: CANONICAL_POSE.innerAngle,
    rotorAngle: CANONICAL_POSE.rotorAngle,

    outerVel: 0,
    middleVel: 0,
    innerVel: 0,
    rotorVel: 0.55,

    powerLevel: 0.26,
    sweepProgress: 0,
    sweepActive: false,

    resetting: false,
    draggingPart: null, // 'outer' | 'middle' | 'inner' | 'rotor' | null
    hoveredPart: null,
    time: 0,
  };
}

export function triggerResetOrientation(state) {
  state.resetting = true;
  state.outerVel *= 0.2;
  state.middleVel *= 0.2;
  state.innerVel *= 0.2;
}

export function triggerActivationImpulse(state) {
  state.resetting = false;
  state.sweepActive = true;
  state.sweepProgress = 0;
  // Smooth mechanical spin-up kick distributed proportionally across nested bearings
  state.rotorVel += 1.65;
  state.innerVel += 0.52;
  state.middleVel -= 0.34;
  state.outerVel += 0.14;
}

export function applyPointerDragTorque(state, part, deltaX, deltaY) {
  const sensitivity = 0.0082;
  state.resetting = false;

  if (part === 'outer') {
    const impulse = deltaY * sensitivity * 0.92;
    state.outerAngle += impulse;
    state.outerVel = THREE.MathUtils.clamp(impulse * 42, -5.5, 5.5);
    state.middleVel += deltaX * 0.015;
  } else if (part === 'middle') {
    const impulse = (-deltaX + deltaY * 0.45) * sensitivity;
    state.middleAngle += impulse;
    state.middleVel = THREE.MathUtils.clamp(impulse * 45, -7.2, 7.2);
    state.innerVel += deltaX * 0.014;
  } else if (part === 'inner') {
    const impulse = deltaX * sensitivity;
    state.innerAngle += impulse;
    state.innerVel = THREE.MathUtils.clamp(impulse * 48, -8.5, 8.5);
    state.rotorVel += impulse * 18;
  } else if (part === 'rotor') {
    const impulse = deltaX * sensitivity * 1.25;
    state.rotorAngle += impulse;
    state.rotorVel = THREE.MathUtils.clamp(impulse * 58, -12, 12);
    state.innerVel += impulse * 8;
  }
}

export function applyKeyboardTorque(state, key, part = 'inner') {
  state.resetting = false;
  const dir = key === 'ArrowLeft' || key === 'ArrowUp' ? -1 : 1;
  if (part === 'outer') {
    state.outerVel = THREE.MathUtils.clamp(state.outerVel + dir * 1.1, -5, 5);
  } else if (part === 'middle') {
    state.middleVel = THREE.MathUtils.clamp(state.middleVel + dir * 1.4, -6, 6);
  } else {
    state.innerVel = THREE.MathUtils.clamp(state.innerVel + dir * 1.8, -7, 7);
    state.rotorVel = THREE.MathUtils.clamp(state.rotorVel + dir * 2.2, -11, 11);
  }
}

/**
 * Advances nested gimbal & rotor physics by dt (clamped to avoid large tab-switch steps).
 * Driven motor torque sustains rotor cruise speed; bearing friction damps free impulses smoothly.
 */
export function stepGyroscopePhysics(state, rawDt, { coreActive, reducedMotion }) {
  if (reducedMotion) {
    state.outerAngle = CANONICAL_POSE.outerAngle;
    state.middleAngle = CANONICAL_POSE.middleAngle;
    state.innerAngle = CANONICAL_POSE.innerAngle;
    state.rotorAngle = CANONICAL_POSE.rotorAngle;
    state.powerLevel = coreActive ? 0.85 : 0.32;
    return;
  }

  const dt = Math.min(rawDt, 0.04);
  state.time += dt;

  // Sweep highlight progression when core is activated
  if (state.sweepActive) {
    state.sweepProgress += dt * 0.65;
    if (state.sweepProgress >= 1) {
      state.sweepActive = false;
      state.sweepProgress = 0;
    }
  }

  // Smooth reset back to canonical rest angles if requested explicitly via RESET AXES button
  if (state.resetting) {
    const ease = 1 - Math.exp(-5.2 * dt);
    state.outerAngle = THREE.MathUtils.lerp(state.outerAngle, CANONICAL_POSE.outerAngle, ease);
    state.middleAngle = THREE.MathUtils.lerp(state.middleAngle, CANONICAL_POSE.middleAngle, ease);
    state.innerAngle = THREE.MathUtils.lerp(state.innerAngle, CANONICAL_POSE.innerAngle, ease);
    state.outerVel *= Math.exp(-8 * dt);
    state.middleVel *= Math.exp(-8 * dt);
    state.innerVel *= Math.exp(-8 * dt);
    if (
      Math.abs(state.outerAngle - CANONICAL_POSE.outerAngle) < 0.004 &&
      Math.abs(state.middleAngle - CANONICAL_POSE.middleAngle) < 0.004 &&
      Math.abs(state.innerAngle - CANONICAL_POSE.innerAngle) < 0.004
    ) {
      state.outerAngle = CANONICAL_POSE.outerAngle;
      state.middleAngle = CANONICAL_POSE.middleAngle;
      state.innerAngle = CANONICAL_POSE.innerAngle;
      state.resetting = false;
    }
  }

  // Drive motor torque + bearing friction on CoreRotor
  const targetRotorVel = coreActive ? 3.45 : 0.58;
  const kMotor = coreActive ? 2.6 : 1.15;
  if (state.draggingPart !== 'rotor') {
    const motorTorque = kMotor * (targetRotorVel - state.rotorVel);
    const bearingFriction = -0.35 * state.rotorVel;
    state.rotorVel += (motorTorque + bearingFriction) * dt;
    state.rotorAngle += state.rotorVel * dt;
  }

  const normRotor = Math.min(1.6, Math.abs(state.rotorVel) / 3.45);
  const targetPower = coreActive ? Math.min(1, 0.55 + normRotor * 0.45) : Math.min(0.68, 0.24 + normRotor * 0.3);
  state.powerLevel += (targetPower - state.powerLevel) * (1 - Math.exp(-3.4 * dt));

  // Subtle multi-axis gyroscopic precession & bearing inertia for each ring (never one shared spin!)
  const gyroAmp = coreActive ? 1.0 : 0.34;
  if (!state.resetting) {
    if (state.draggingPart !== 'outer') {
      // Gentle rocking precession torque around outer X-trunnions kept within comfortable framing band
      const restPullOuter = (CANONICAL_POSE.outerAngle + Math.sin(state.time * 0.42) * 0.14 * gyroAmp - state.outerAngle) * 1.45;
      state.outerVel += restPullOuter * dt;
      state.outerVel *= Math.exp(-2.15 * dt);
      state.outerAngle += state.outerVel * dt;
      // Mechanical trunnion safety stops so outer wide belt never obscures core from awkward edge-on flip
      if (state.outerAngle > 0.92) {
        state.outerAngle = 0.92;
        state.outerVel *= -0.3;
      } else if (state.outerAngle < -0.56) {
        state.outerAngle = -0.56;
        state.outerVel *= -0.3;
      }
    }

    if (state.draggingPart !== 'middle') {
      // Continuous slow independent gyroscopic drive + precession ripple around Z bearing
      const targetMidVel = coreActive ? -0.34 + Math.cos(state.time * 0.57) * 0.16 : -0.055;
      state.middleVel += (targetMidVel - state.middleVel) * 0.85 * dt;
      state.middleVel *= Math.exp(-0.92 * dt);
      state.middleAngle += state.middleVel * dt;
    }

    if (state.draggingPart !== 'inner') {
      // Orthogonal Y-axis precession inside middle ring (faster when core is powered up)
      const targetInnerVel = coreActive ? 0.58 + Math.sin(state.time * 0.81) * 0.22 : 0.11;
      state.innerVel += (targetInnerVel - state.innerVel) * 1.05 * dt;
      state.innerVel *= Math.exp(-0.88 * dt);
      state.innerAngle += state.innerVel * dt;
    }
  }
}

/** Applies exact local axis quaternions directly onto GLB mechanical pivot nodes. */
export function applyPivotOrientations(nodes, state) {
  if (nodes.outerPivot) {
    nodes.outerPivot.quaternion.setFromAxisAngle(AXIS_X, state.outerAngle);
  }
  if (nodes.middlePivot) {
    nodes.middlePivot.quaternion.setFromAxisAngle(AXIS_Z, state.middleAngle);
  }
  if (nodes.innerPivot) {
    nodes.innerPivot.quaternion.setFromAxisAngle(AXIS_Y, state.innerAngle);
  }
  if (nodes.coreRotor) {
    nodes.coreRotor.quaternion.setFromAxisAngle(AXIS_Y, state.rotorAngle);
  }
}
