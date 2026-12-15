import * as THREE from 'three';

/**
 * Single-Quaternion 3-Axis Tumbling & Physical Inertia Controller for the AB Amulet.
 *
 * Motion States:
 * - IDLE_TUMBLE:   Smooth, non-repeating 3-axis (X/Y/Z) unstable tumbling via
 *                  incommensurate low-frequency harmonic modulation.
 * - DRAGGING:      Direct 360° world-X/Y pointer manipulation with timestamped
 *                  smoothed velocity estimation (mouse & touch via Pointer Events).
 * - MOMENTUM:      Preserves exact release orientation and transfers drag velocity
 *                  into 3D angular velocity with frame-rate-independent exponential damping.
 * - BLEND_TO_IDLE: Smoothly blends decaying momentum back into the idle tumbling
 *                  angular-velocity field without ever resetting orientation.
 * - RESETTING:     Explicit user-triggered (RESET button / double-click) slerp back
 *                  to canonical resting orientation, then resumes IDLE_TUMBLE.
 */
const MotionState = {
  IDLE_TUMBLE: 'IDLE_TUMBLE',
  DRAGGING: 'DRAGGING',
  MOMENTUM: 'MOMENTUM',
  BLEND_TO_IDLE: 'BLEND_TO_IDLE',
  RESETTING: 'RESETTING'
};

export function createEmblemControls(emblemGroup, domElement, { reducedMotion = false } = {}) {
  let isEnabled = false;
  let state = MotionState.IDLE_TUMBLE;
  let activePointerId = null;

  // Pointer tracking & smoothed velocity estimation
  let lastPointerX = 0;
  let lastPointerY = 0;
  let lastMoveTime = performance.now();
  let dragVelX = 0;
  let dragVelY = 0;

  const ROTATE_SPEED = 0.0062;     // rad / px
  const MAX_ANGULAR_VEL = 11.5;    // rad / s cap
  const FRICTION_DAMPING = 2.05;   // exponential decay rate (heavy metal feel)
  const MOMENTUM_HANDOFF = 0.36;   // rad / s threshold to begin blending into idle
  const IDLE_BLEND_RATE = 1.65;    // 1/s velocity-field blend rate
  const STATIONARY_CUTOFF_MS = 95; // stationary release produces zero artificial kick

  // Authoritative 3-component angular velocity vector (rad/s in world space)
  const angularVelocity = new THREE.Vector3(0.06, 0.14, 0.02);
  const targetIdleVel = new THREE.Vector3();

  // Continuous deterministic time accumulator for non-repeating 3-axis idle tumbling
  let idleTime = 0;
  let blendElapsed = 0;

  // Explicit Reset Tweening State (RESET button or double-click ONLY)
  let resetProgress = 1.0;
  const RESET_DURATION = 0.65;
  const qResetStart = new THREE.Quaternion();
  const qResetTarget = new THREE.Quaternion();
  const baseQuaternion = new THREE.Quaternion();

  // Pre-allocated math objects (zero per-frame allocations)
  const qDelta = new THREE.Quaternion();
  const qY = new THREE.Quaternion();
  const qX = new THREE.Quaternion();
  const axisX = new THREE.Vector3(1, 0, 0);
  const axisY = new THREE.Vector3(0, 1, 0);
  const rotAxis = new THREE.Vector3();

  let prevBodyUserSelect = '';

  const lockUserSelect = () => {
    if (typeof document !== 'undefined' && document.body) {
      prevBodyUserSelect = document.body.style.userSelect;
      document.body.style.userSelect = 'none';
    }
  };

  const restoreUserSelect = () => {
    if (typeof document !== 'undefined' && document.body) {
      document.body.style.userSelect = prevBodyUserSelect;
    }
  };

  /**
   * Deterministic, non-repeating 3-axis idle angular velocity field.
   * Uses incommensurate frequencies so the medallion never falls into a short
   * mechanical loop while occasionally exposing front, reverse, and sidewalls.
   */
  const computeIdleTargetVelocity = (t, out) => {
    if (reducedMotion) {
      return out.set(0, 0, 0);
    }
    const wy =
      0.16 * Math.sin(t * 0.23 + 0.4) +
      0.11 * Math.cos(t * 0.41 + 1.7) +
      0.06 * Math.sin(t * 0.67 + 2.9);

    const wx =
      0.12 * Math.cos(t * 0.29 + 0.9) +
      0.08 * Math.sin(t * 0.53 + 2.1) +
      0.04 * Math.cos(t * 0.79 + 0.3);

    const wz =
      0.055 * Math.sin(t * 0.19 + 1.3) +
      0.035 * Math.cos(t * 0.47 + 2.6);

    return out.set(wx, wy, wz);
  };

  // ─── Pointer Manipulation ───
  const finishDrag = (isCancel = false) => {
    if (state !== MotionState.DRAGGING) return;

    if (activePointerId !== null) {
      try {
        if (domElement.hasPointerCapture?.(activePointerId)) {
          domElement.releasePointerCapture(activePointerId);
        }
      } catch {
        // Ignore if capture was already released by browser
      }
      activePointerId = null;
    }

    restoreUserSelect();
    domElement.style.cursor = isEnabled ? 'grab' : 'default';

    const now = performance.now();
    const isStationary = isCancel || now - lastMoveTime > STATIONARY_CUTOFF_MS;

    if (isStationary) {
      dragVelX = 0;
      dragVelY = 0;
      angularVelocity.set(0, 0, 0);
      blendElapsed = 0;
      state = MotionState.BLEND_TO_IDLE;
      return;
    }

    // Transfer smoothed pointer drag velocity directly into 3D angular velocity
    angularVelocity.set(dragVelX, dragVelY, 0);
    const speed = angularVelocity.length();
    if (speed > MOMENTUM_HANDOFF) {
      state = MotionState.MOMENTUM;
    } else if (speed > 0.001) {
      blendElapsed = 0;
      state = MotionState.BLEND_TO_IDLE;
    } else {
      angularVelocity.set(0, 0, 0);
      blendElapsed = 0;
      state = MotionState.BLEND_TO_IDLE;
    }
  };

  const onPointerDown = (e) => {
    if (!isEnabled) return;
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;

    activePointerId = e.pointerId;
    try {
      domElement.setPointerCapture?.(e.pointerId);
    } catch {
      // Ignore synthetic events without active pointer
    }

    state = MotionState.DRAGGING;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    lastMoveTime = performance.now();
    dragVelX = 0;
    dragVelY = 0;
    angularVelocity.set(0, 0, 0);
    lockUserSelect();
    domElement.style.cursor = 'grabbing';
  };

  const onPointerMove = (e) => {
    if (state !== MotionState.DRAGGING || !isEnabled) return;
    if (activePointerId !== null && e.pointerId !== activePointerId) return;

    const now = performance.now();
    const dtMove = Math.max((now - lastMoveTime) / 1000, 0.004);
    const deltaX = e.clientX - lastPointerX;
    const deltaY = e.clientY - lastPointerY;

    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    lastMoveTime = now;

    if (deltaX === 0 && deltaY === 0) return;

    // Immediate world-space X & Y rotation preserving current orientation (full 360°)
    const angleY = deltaX * ROTATE_SPEED;
    const angleX = deltaY * ROTATE_SPEED;

    qY.setFromAxisAngle(axisY, angleY);
    qX.setFromAxisAngle(axisX, angleX);
    qDelta.multiplyQuaternions(qY, qX);
    emblemGroup.quaternion.premultiply(qDelta).normalize();

    // Smooth angular velocity estimate to avoid pointer-sample spikes
    const instVelY = THREE.MathUtils.clamp(angleY / dtMove, -MAX_ANGULAR_VEL, MAX_ANGULAR_VEL);
    const instVelX = THREE.MathUtils.clamp(angleX / dtMove, -MAX_ANGULAR_VEL, MAX_ANGULAR_VEL);
    const alpha = 1 - Math.exp(-dtMove * 28);
    dragVelX = THREE.MathUtils.lerp(dragVelX, instVelX, alpha);
    dragVelY = THREE.MathUtils.lerp(dragVelY, instVelY, alpha);
  };

  const onPointerUp = (e) => {
    if (activePointerId !== null && e.pointerId !== activePointerId) return;
    finishDrag(false);
  };

  const onPointerCancel = (e) => {
    if (activePointerId !== null && e.pointerId !== activePointerId) return;
    finishDrag(true);
  };

  const onWindowBlur = () => {
    finishDrag(true);
  };

  const resetToCanonical = () => {
    if (!isEnabled) return;
    state = MotionState.RESETTING;
    resetProgress = 0;
    qResetStart.copy(emblemGroup.quaternion);
    qResetTarget.copy(baseQuaternion);
    angularVelocity.set(0, 0, 0);
    dragVelX = 0;
    dragVelY = 0;
  };

  const onDoubleClick = (e) => {
    e.preventDefault();
    resetToCanonical();
  };

  domElement.style.cursor = 'default';
  domElement.style.touchAction = 'none';

  domElement.addEventListener('pointerdown', onPointerDown, { passive: true });
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerup', onPointerUp, { passive: true });
  window.addEventListener('pointercancel', onPointerCancel, { passive: true });
  window.addEventListener('blur', onWindowBlur);
  domElement.addEventListener('dblclick', onDoubleClick);

  // ─── Single Authoritative Quaternion Integration Loop ───
  const update = (rawDelta) => {
    if (!isEnabled || rawDelta <= 0) return;

    // Clamp extreme delta after tab inactivity
    const delta = Math.min(rawDelta, 0.05);

    if (state === MotionState.DRAGGING) {
      return;
    }

    if (state === MotionState.RESETTING) {
      resetProgress += delta / RESET_DURATION;
      if (resetProgress >= 1.0) {
        resetProgress = 1.0;
        emblemGroup.quaternion.copy(qResetTarget);
        angularVelocity.set(0, 0, 0);
        blendElapsed = 0;
        state = MotionState.BLEND_TO_IDLE;
        return;
      }
      const ease = 1 - Math.pow(1 - resetProgress, 3);
      emblemGroup.quaternion.slerpQuaternions(qResetStart, qResetTarget, ease);
      return;
    }

    idleTime += delta;
    computeIdleTargetVelocity(idleTime, targetIdleVel);

    if (state === MotionState.MOMENTUM) {
      const damping = Math.exp(-FRICTION_DAMPING * delta);
      angularVelocity.multiplyScalar(damping);

      if (angularVelocity.length() <= MOMENTUM_HANDOFF) {
        blendElapsed = 0;
        state = MotionState.BLEND_TO_IDLE;
      }
    } else if (state === MotionState.BLEND_TO_IDLE) {
      blendElapsed += delta;
      const blendAlpha = 1 - Math.exp(-IDLE_BLEND_RATE * delta);
      angularVelocity.lerp(targetIdleVel, blendAlpha);

      if (blendElapsed > 1.4 && angularVelocity.distanceTo(targetIdleVel) < 0.015) {
        state = MotionState.IDLE_TUMBLE;
      }
    } else {
      // IDLE_TUMBLE: follow smoothly modulated 3-axis target velocity
      const followAlpha = 1 - Math.exp(-3.0 * delta);
      angularVelocity.lerp(targetIdleVel, followAlpha);
    }

    // Integrate 3-component angular velocity onto the single authoritative quaternion
    const speed = angularVelocity.length();
    if (speed > 1e-5) {
      rotAxis.copy(angularVelocity).divideScalar(speed);
      qDelta.setFromAxisAngle(rotAxis, speed * delta);
      emblemGroup.quaternion.premultiply(qDelta).normalize();
    }
  };

  const dispose = () => {
    restoreUserSelect();
    domElement.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerCancel);
    window.removeEventListener('blur', onWindowBlur);
    domElement.removeEventListener('dblclick', onDoubleClick);
  };

  return {
    setEnabled: (val) => {
      isEnabled = val;
      if (!val && state === MotionState.DRAGGING) {
        finishDrag(true);
      }
      domElement.style.cursor = val ? 'grab' : 'default';
    },
    syncAfterHandoff: () => {
      // Preserve exact handoff quaternion and enter smooth idle blend
      angularVelocity.set(0.04, 0.12, 0.02);
      blendElapsed = 0;
      state = MotionState.BLEND_TO_IDLE;
    },
    setBaseQuaternion: (quat) => {
      baseQuaternion.copy(quat);
    },
    resetToCanonical,
    update,
    dispose
  };
}
