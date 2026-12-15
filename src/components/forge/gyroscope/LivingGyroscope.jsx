import React, { Suspense, useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { RotateCcw } from 'lucide-react';
import GyroscopeRig from './GyroscopeRig';
import {
  applyKeyboardTorque,
  createPhysicsState,
  triggerActivationImpulse,
  triggerResetOrientation,
} from './GimbalController';
import './chapter03Gallery.css';

const REFERENCE_FALLBACK_SRC = '/gyroscope/gyroscope-reference.png';

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

const HAS_WEBGL =
  typeof window !== 'undefined'
    ? (() => {
        try {
          const c = document.createElement('canvas');
          const gl = c.getContext('webgl2') || c.getContext('webgl') || c.getContext('experimental-webgl');
          if (gl) {
            gl.getExtension('WEBGL_lose_context')?.loseContext();
            return true;
          }
          return false;
        } catch {
          return false;
        }
      })()
    : false;

class GyroscopeErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(err) {
    this.props.onError?.(err);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

const PART_LABELS = {
  outer: 'OUTER BELT · X-TRUNNION BEARING',
  middle: 'MIDDLE BRONZE GIMBAL · Z-AXIS BEARING',
  inner: 'INNER BRASS COLLAR · Y-AXIS BEARING',
  rotor: 'CENTRAL CORE ROTOR · HIGH-TORQUE SPINDLE',
};

/**
 * LivingGyroscope — Chapter 03 interactive Three.js / React Three Fiber 3D instrument.
 * Hosts the reconstructed multi-pivot GLB, constrained quaternion gimbal solver,
 * internal core plasma light, pointer torque raycasting, offscreen pause, and WebGL fallback.
 */
export default function LivingGyroscope({
  isActive = false,
  reducedMotion = false,
  selectedPartId = 'core',
  onSelectPart,
  coreActive = false,
  activatePulseKey = 0,
  resetPulseKey = 0,
  onResetAxes,
}) {
  const containerRef = useRef(null);
  const physicsRef = useRef(null);

  const mounted = useSyncExternalStore(emptySubscribe, getClientSnapshot, getServerSnapshot);
  const [inViewport, setInViewport] = useState(true);
  const [webglFailed, setWebglFailed] = useState(false);
  const [hoveredPart, setHoveredPart] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (!physicsRef.current) {
      physicsRef.current = createPhysicsState();
    }
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(
      ([entry]) => setInViewport(entry.isIntersecting),
      { threshold: 0.04 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Trigger physical motor kick + brass engraving sweep when core activation increments
  const lastPulseRef = useRef(activatePulseKey);
  useEffect(() => {
    if (activatePulseKey !== lastPulseRef.current) {
      lastPulseRef.current = activatePulseKey;
      if (physicsRef.current) {
        triggerActivationImpulse(physicsRef.current);
      }
    }
  }, [activatePulseKey]);

  // Trigger gentle resting orientation restore when RESET AXES clicked
  const lastResetRef = useRef(resetPulseKey);
  useEffect(() => {
    if (resetPulseKey !== lastResetRef.current) {
      lastResetRef.current = resetPulseKey;
      if (physicsRef.current) {
        triggerResetOrientation(physicsRef.current);
      }
    }
  }, [resetPulseKey]);

  const handleKeyDown = useCallback(
    (e) => {
      if (reducedMotion || !physicsRef.current) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        const activeTarget = hoveredPart || (selectedPartId === 'schema' ? 'outer' : selectedPartId === 'cli' ? 'middle' : 'inner');
        applyKeyboardTorque(physicsRef.current, e.key, activeTarget);
      } else if (e.key.toLowerCase() === 'r') {
        triggerResetOrientation(physicsRef.current);
        onResetAxes?.();
      }
    },
    [hoveredPart, onResetAxes, reducedMotion, selectedPartId]
  );

  const shouldRunLoop = mounted && HAS_WEBGL && !webglFailed && isActive && inViewport && !reducedMotion;

  const fallbackView = (
    <div className={`op-ch3-fallback ${coreActive ? 'is-energized' : ''}`}>
      <div className="op-ch3-fallback-shadow" aria-hidden="true" />
      <img
        src={REFERENCE_FALLBACK_SRC}
        alt="Antique brass mechanical gyroscope on a black marble pedestal housing interlocking dark steel cubes and a glowing crimson-orange energy core"
        className="op-ch3-fallback-img"
      />
    </div>
  );

  return (
    <div
      ref={containerRef}
      className={`art-gyro-root ${hoveredPart ? 'is-hovering' : ''} ${isDragging ? 'is-dragging' : ''} ${coreActive ? 'is-active-core' : ''}`}
      role="region"
      aria-label="Interactive 3D Mechanical Gyroscope"
    >
      <div
        className="art-gyro-stage"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        aria-label="Interactive 3D mechanical gyroscope assembly. Drag any gimbal ring or use arrow keys to apply torque, press R to reset axes."
      >
        {/* Soft physical contact pedestal aura linking 3D canvas cleanly into room plinth */}
        <div className="art-gyro-pedestal-aura" aria-hidden="true" />

        {mounted && HAS_WEBGL && !webglFailed ? (
          <GyroscopeErrorBoundary fallback={fallbackView} onError={() => setWebglFailed(true)}>
            <Canvas
              shadows={!reducedMotion}
              dpr={[1, 2]}
              frameloop={shouldRunLoop ? 'always' : 'demand'}
              camera={{ position: [0, 0.45, 8.75], fov: 39, near: 0.1, far: 60 }}
              gl={{
                antialias: true,
                alpha: true,
                powerPreference: 'high-performance',
                toneMapping: THREE.ACESFilmicToneMapping,
                toneMappingExposure: 1.08,
              }}
              onCreated={({ gl }) => {
                const canvas = gl.domElement;
                canvas.addEventListener(
                  'webglcontextlost',
                  (ev) => {
                    ev.preventDefault();
                    setWebglFailed(true);
                  },
                  { once: true }
                );
              }}
              className="art-gyro-canvas"
            >
              <Suspense fallback={null}>
                <GyroscopeRig
                  physicsRef={physicsRef}
                  coreActive={coreActive}
                  selectedPartId={selectedPartId}
                  reducedMotion={reducedMotion}
                  onSelectPart={onSelectPart}
                  onHoverPart={setHoveredPart}
                  onInteractionChange={setIsDragging}
                />
              </Suspense>
            </Canvas>
          </GyroscopeErrorBoundary>
        ) : (
          fallbackView
        )}

        {/* Quiet archival instrument telemetry bar & manual axis reset */}
        <div className="art-gyro-hud-footer">
          <span className="art-gyro-status" aria-live="polite">
            {isDragging && hoveredPart
              ? `APPLYING TORQUE · ${PART_LABELS[hoveredPart]}`
              : hoveredPart
                ? `DRAG OR FLICK · ${PART_LABELS[hoveredPart]}`
                : coreActive
                  ? 'DRIVE TORQUE ACTIVE · DRAG ANY GIMBAL RING'
                  : 'THREE-AXIS BEARING RIG · DRAG ANY RING'}
          </span>

          <button
            type="button"
            onClick={() => {
              if (physicsRef.current) {
                triggerResetOrientation(physicsRef.current);
              }
              onResetAxes?.();
            }}
            className="art-gyro-reset-btn"
            aria-label="Reset gyroscope ring orientations"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            <span>RESET AXES</span>
          </button>
        </div>
      </div>
    </div>
  );
}
