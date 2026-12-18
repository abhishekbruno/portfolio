import React, { Suspense, lazy, useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useMotionValueEvent } from 'framer-motion';
import ErrorBoundary from '../../ui/ErrorBoundary';

const ExecutionCoreCanvas = lazy(() => import('./ExecutionCoreCanvas'));

const DESKTOP_FALLBACK_SRC = `${import.meta.env.BASE_URL}execution-core/execution_core_assembled_2k.webp`;
const MOBILE_FALLBACK_SRC = `${import.meta.env.BASE_URL}execution-core/execution_core_mobile_fallback.webp`;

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

function detectLowTierDevice() {
  if (typeof window === 'undefined') return false;
  const mobile = window.matchMedia?.('(max-width: 767px)')?.matches ?? false;
  const lowMem = typeof navigator !== 'undefined' && typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 4;
  return mobile || lowMem;
}

/**
 * ContinentalExecutionCore — Interactive 3D & Unreal-fallback wrapper for the
 * "FROM CONCEPT TO EXECUTION" section. Handles lazy mounting, adaptive quality tiers,
 * offscreen suspension, scroll-driven choreography, pointer parallax, and WebGL fallback.
 */
export default function ContinentalExecutionCore({ scrollProgress, reducedMotion = false }) {
  const containerRef = useRef(null);
  const progressRef = useRef(reducedMotion ? 1.0 : 0.0);
  const pointerRef = useRef({ x: 0, y: 0, active: false });

  const mounted = useSyncExternalStore(emptySubscribe, getClientSnapshot, getServerSnapshot);
  const [isLowTier, setIsLowTier] = useState(detectLowTierDevice);
  const [shouldMount3D, setShouldMount3D] = useState(false);
  const [inViewport, setInViewport] = useState(true);
  const [docHidden, setDocHidden] = useState(() => (typeof document !== 'undefined' ? document.hidden : false));
  const [modelReady, setModelReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [phaseLabel, setPhaseLabel] = useState(reducedMotion ? 'PHASE E // VALIDATED' : 'PHASE A // DORMANT');
  const [scrollVersion, setScrollVersion] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const mq = window.matchMedia('(max-width: 767px)');
    const syncTier = () => setIsLowTier(detectLowTierDevice());
    syncTier();
    mq.addEventListener('change', syncTier);
    return () => mq.removeEventListener('change', syncTier);
  }, []);

  useEffect(() => {
    const onVis = () => setDocHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Lazy mount when approaching viewport + offscreen suspension observer
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShouldMount3D(true);
      setInViewport(true);
      return undefined;
    }

    const mountObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setShouldMount3D(true);
          mountObserver.disconnect();
        }
      },
      { rootMargin: '320px 0px', threshold: 0.01 }
    );
    mountObserver.observe(el);

    const viewObserver = new IntersectionObserver(
      ([entry]) => setInViewport(Boolean(entry?.isIntersecting)),
      { rootMargin: '80px 0px', threshold: 0.02 }
    );
    viewObserver.observe(el);

    return () => {
      mountObserver.disconnect();
      viewObserver.disconnect();
    };
  }, []);

  // Sync initial and live scroll progress cleanly (fully reversible)
  useEffect(() => {
    if (reducedMotion) {
      progressRef.current = 1.0;
      return;
    }
    const initial = scrollProgress?.get?.();
    if (typeof initial === 'number') {
      progressRef.current = initial;
    }
  }, [scrollProgress, reducedMotion]);

  useMotionValueEvent(scrollProgress, 'change', (latest) => {
    if (reducedMotion) return;
    progressRef.current = latest;
    setScrollVersion((v) => (v + 1) & 0x3fff);
  });

  const handlePointerMove = useCallback(
    (e) => {
      if (reducedMotion || e.pointerType === 'touch') return;
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      pointerRef.current = { x: nx, y: ny, active: true };
    },
    [reducedMotion]
  );

  const handlePointerLeave = useCallback(() => {
    pointerRef.current = { x: 0, y: 0, active: false };
  }, []);

  const handleModelReady = useCallback(() => {
    setModelReady(true);
  }, []);

  const handleWebGLFailure = useCallback(() => {
    setWebglFailed(true);
  }, []);

  const canRenderWebGL = mounted && HAS_WEBGL && !webglFailed;
  const shouldRunLoop = canRenderWebGL && shouldMount3D && inViewport && !docHidden && !reducedMotion;
  const fallbackSrc = isLowTier ? MOBILE_FALLBACK_SRC : DESKTOP_FALLBACK_SRC;
  const showFallback = !canRenderWebGL || !modelReady;

  const staticFallback = (
    <div className={`op-core-fallback-wrap ${showFallback ? 'is-visible' : 'is-hidden'}`}>
      <img
        src={fallbackSrc}
        alt="Continental Execution Core: four suspended blackened-steel and antique-brass mechanical layers connected by a crimson energy conduit"
        className="op-core-fallback-img"
        loading="lazy"
        decoding="async"
      />
    </div>
  );

  return (
    <div
      ref={containerRef}
      className="op-core-stage"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      role="region"
      aria-label="Continental Execution Core interactive 3D assembly"
    >
      <div className="op-core-ambient-halo" aria-hidden="true" />

      {staticFallback}

      {canRenderWebGL && shouldMount3D && (
        <ErrorBoundary
          fallback={null}
          onError={handleWebGLFailure}
        >
          <Suspense fallback={null}>
            <ExecutionCoreCanvas
              isLowTier={isLowTier}
              progressRef={progressRef}
              pointerRef={pointerRef}
              scrollVersion={scrollVersion}
              shouldRunLoop={shouldRunLoop}
              inViewport={inViewport}
              reducedMotion={reducedMotion}
              onPhaseChange={setPhaseLabel}
              onModelReady={handleModelReady}
              onWebGLFailure={handleWebGLFailure}
            />
          </Suspense>
        </ErrorBoundary>
      )}

      <div className="op-core-phase-tag" aria-live="polite">
        <span className="op-core-phase-dot" aria-hidden="true" />
        <span>{phaseLabel}</span>
      </div>
    </div>
  );
}
