import React, { Suspense, lazy, useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { RotateCcw } from 'lucide-react';
import { MODULAR_ENGINE_MODULES } from './modularEngineStages';
import './modularEngine.css';

const ModularEngineCanvas = lazy(() => import('./ModularEngineCanvas'));

const FALLBACK_WEBP_SRC = `${import.meta.env.BASE_URL}modular-engine/modular_engine_fallback.webp`;
const FALLBACK_PNG_SRC = `${import.meta.env.BASE_URL}modular-engine/modular_engine_fallback.png`;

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

class EngineErrorBoundary extends React.Component {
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

/**
 * ModularExecutionEngine — Chamber 03 interactive 3D Continental Modular Execution Engine.
 * Hosts lazy WebGL R3F rendering, cartridge extraction, coupled gear drive animation,
 * offscreen suspension, reduced-motion handling, and transparent static fallback.
 */
export default function ModularExecutionEngine({
  isActive = false,
  reducedMotion = false,
  selectedModuleId = 'core',
  onSelectModule,
  systemActive = false,
  pulseKey = 0,
  resetKey = 0,
  onResetView,
}) {
  const containerRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0, active: false });

  const mounted = useSyncExternalStore(emptySubscribe, getClientSnapshot, getServerSnapshot);
  const [inViewport, setInViewport] = useState(true);
  const [hasEntered, setHasEntered] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [modelReady, setModelReady] = useState(false);
  const [hoveredPart, setHoveredPart] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLowTier, setIsLowTier] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const evaluateTier = () => {
      const mobile = window.innerWidth < 768;
      const lowCores = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4;
      setIsLowTier(mobile || lowCores);
    };
    evaluateTier();
    window.addEventListener('resize', evaluateTier, { passive: true });
    return () => window.removeEventListener('resize', evaluateTier);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setHasEntered(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        const visible = Boolean(entry?.isIntersecting);
        setInViewport(visible);
        if (visible) setHasEntered(true);
      },
      { rootMargin: '120px 0px', threshold: 0.02 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const handleModelReady = useCallback(() => {
    setModelReady(true);
  }, []);

  const handleWebGLFailure = useCallback(() => {
    setWebglFailed(true);
  }, []);

  const handlePointerMove = useCallback(
    (e) => {
      if (reducedMotion || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerRef.current.y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      pointerRef.current.active = true;
    },
    [reducedMotion]
  );

  const handlePointerLeave = useCallback(() => {
    pointerRef.current.active = false;
  }, []);

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const curIdx = Math.max(
          0,
          MODULAR_ENGINE_MODULES.findIndex((m) => m.id === selectedModuleId)
        );
        const delta = e.key === 'ArrowRight' ? 1 : -1;
        const next = MODULAR_ENGINE_MODULES[(curIdx + delta + MODULAR_ENGINE_MODULES.length) % MODULAR_ENGINE_MODULES.length];
        onSelectModule?.(next.id);
      } else if (e.key.toLowerCase() === 'r') {
        onResetView?.();
      }
    },
    [selectedModuleId, onSelectModule, onResetView]
  );

  const showCanvas = mounted && HAS_WEBGL && !webglFailed && (hasEntered || isActive);
  const shouldRunLoop = showCanvas && isActive && inViewport && !reducedMotion;

  const fallbackView = (
    <div className={`op-ch3-fallback ${modelReady && showCanvas ? 'is-hidden' : ''}`}>
      <div className="op-ch3-fallback-shadow" aria-hidden="true" />
      <picture>
        <source srcSet={FALLBACK_WEBP_SRC} type="image/webp" />
        <img
          src={FALLBACK_PNG_SRC}
          alt="The Continental Modular Execution Engine — blackened steel and antique brass four-cartridge mechanical unit with crimson glass core and exposed gear train"
          className="op-ch3-fallback-img"
        />
      </picture>
    </div>
  );

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`op-engine-root ${hoveredPart ? 'is-hovering' : ''} ${isDragging ? 'is-dragging' : ''} ${systemActive ? 'is-operational' : ''}`}
      role="region"
      aria-label="Interactive 3D Continental Modular Execution Engine"
    >
      <div
        className="op-engine-stage"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        aria-label="Interactive 3D Modular Execution Engine. Click any cartridge or the crimson core to inspect, drag to orbit, or press R to reset view."
      >
        <div className="op-engine-pedestal-aura" aria-hidden="true" />

        {fallbackView}

        {showCanvas && (
          <EngineErrorBoundary fallback={null} onError={handleWebGLFailure}>
            <Suspense fallback={null}>
              <ModularEngineCanvas
                isLowTier={isLowTier}
                systemActive={systemActive}
                selectedModuleId={selectedModuleId}
                pulseKey={pulseKey}
                resetKey={resetKey}
                shouldRunLoop={shouldRunLoop}
                reducedMotion={reducedMotion}
                pointerRef={pointerRef}
                onSelectModule={onSelectModule}
                onHoverChange={setHoveredPart}
                onDragChange={setIsDragging}
                onModelReady={handleModelReady}
                onWebGLFailure={handleWebGLFailure}
              />
            </Suspense>
          </EngineErrorBoundary>
        )}

        {/* Quiet Archival Machine Status Bar & View Reset */}
        <div className="op-engine-hud-bar">
          <div className="op-engine-hud-status" aria-live="polite">
            <span className={`op-engine-status-pip ${systemActive ? 'is-operational' : ''}`} aria-hidden="true" />
            <span className="op-engine-status-text">
              {hoveredPart
                ? `INSPECTING · ${hoveredPart}`
                : systemActive
                  ? 'STATUS: OPERATIONAL'
                  : 'STATUS: STANDBY'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onResetView?.()}
            className="op-engine-reset-btn"
            aria-label="Reset Modular Execution Engine camera orientation"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            <span>RESET VIEW</span>
          </button>
        </div>
      </div>
    </div>
  );
}
