import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ChevronDown, ChevronLeft, ChevronRight, ExternalLink, GitBranch } from 'lucide-react';
import { ContinentalExecutionCore } from './ExecutionVisuals';
import './cinematic/fourChambersCraft.css';
import CinematicChapterTitle from './cinematic/CinematicChapterTitle';
import { HorizontalTextReveal, EditorialStatement } from './cinematic/HorizontalTextReveal';
import ErrorBoundary from '../ui/ErrorBoundary';
import LivingDossier from './LivingDossier';
import ArchitectCovenant from './ArchitectCovenant';
import { COVENANT_STAGES } from './covenantStages';
import ModularExecutionEngine from './modularEngine/ModularExecutionEngine';
import { MODULAR_ENGINE_MODULES } from './modularEngine/modularEngineStages';
import VerificationInstrumentAsset from './VerificationInstrumentAsset';
import ArsenalSection from '../arsenal/ArsenalSection';
import ChamberEnvironment from './ChamberEnvironment';
import AtmosphereLayer from './atmosphere/AtmosphereLayer';
import './atmosphere/atmosphere.css';
import { buildChamberSchedule, clampScrollRange } from './scrollRange';
import { VERIFICATION_CHECKPOINTS } from './verificationCheckpoints';

function lerpSegment(value, start, end, from, to) {
  if (end <= start) return value >= end ? to : from;
  const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
  return from + (to - from) * t;
}

/**
 * Combines reversible entry and exit progress cleanly without hook-order drift.
 */
function useReversibleStageMotion(
  entryProgress,
  exitProgress,
  { entryStart, entryEnd, from, settled, exitStart, exitEnd, exitTo }
) {
  const hasExit = typeof exitStart === 'number' && typeof exitEnd === 'number' && exitEnd > exitStart;
  return useTransform([entryProgress, exitProgress], ([e, x]) => {
    const enterVal = lerpSegment(e, entryStart, entryEnd, from, settled);
    if (!hasExit || x <= exitStart) return enterVal;
    return lerpSegment(x, exitStart, exitEnd, enterVal, exitTo);
  });
}

function splitNarrativeParts(text) {
  const dotIdx = text.indexOf('. ');
  if (dotIdx <= 0) return { quote: text, body: '' };
  return {
    quote: text.slice(0, dotIdx + 1),
    body: text.slice(dotIdx + 2),
  };
}

/**
 * ChamberAssetFrame — Reversible 2.5D depth entrance & Stage A disengage for each artifact.
 * Keeps transform strictly on outer frame so internal interactive state is never overridden.
 */
function ChamberAssetFrame({
  children,
  entryProgress,
  exitProgress,
  entryStart,
  entryEnd,
  exitStart,
  exitEnd,
  animate,
  enterX = 36,
  enterRotateY = 3.2,
  exitX = -18,
  exitRotateY = -3.2
}) {
  const x = useReversibleStageMotion(entryProgress, exitProgress, {
    entryStart,
    entryEnd,
    from: enterX,
    settled: 0,
    exitStart,
    exitEnd,
    exitTo: exitX
  });
  const scale = useReversibleStageMotion(entryProgress, exitProgress, {
    entryStart,
    entryEnd,
    from: 0.945,
    settled: 1,
    exitStart,
    exitEnd,
    exitTo: 0.94
  });
  const rotateY = useReversibleStageMotion(entryProgress, exitProgress, {
    entryStart,
    entryEnd,
    from: enterRotateY,
    settled: 0,
    exitStart,
    exitEnd,
    exitTo: exitRotateY
  });
  const opacity = useReversibleStageMotion(entryProgress, exitProgress, {
    entryStart,
    entryEnd,
    from: 0.24,
    settled: 1,
    exitStart,
    exitEnd,
    exitTo: 0.36
  });

  if (!animate) {
    return (
      <div className="w-full">
        <div className="atmo-asset-parallax w-full">{children}</div>
      </div>
    );
  }

  return (
    <div className="op-asset-perspective w-full">
      <motion.div style={{ x, scale, rotateY, opacity }} className="w-full">
        <div className="atmo-asset-parallax w-full">{children}</div>
      </motion.div>
    </div>
  );
}

/** Scroll-scrubbed chamber container keeping rooms continuously illuminated without black fade gaps. */
function ChamberSceneContent({ children, index, total, timing, progress, pinned, reducedMotion }) {
  const inStart = timing?.inBand ? timing.inBand[0] : 0;
  const settleAt = timing?.settleAt ?? 0;
  const outStart = timing?.disengageStart ?? 1;
  const outEnd = timing?.outBand ? timing.outBand[1] : 1;

  let rawInput;
  let rawScale;

  if (index === 0) {
    rawInput = [outStart, outEnd];
    rawScale = [1, 0.992];
  } else if (index === total - 1) {
    rawInput = [inStart, settleAt];
    rawScale = [0.992, 1];
  } else {
    rawInput = [inStart, settleAt, outStart, outEnd];
    rawScale = [0.992, 1, 1, 0.992];
  }

  const [scaleIn, scaleOut] = clampScrollRange(rawInput, rawScale);
  const scale = useTransform(progress, scaleIn, scaleOut);

  return (
    <motion.div
      className="cc-stage-shell"
      style={pinned && !reducedMotion ? { scale } : undefined}
    >
      {children}
    </motion.div>
  );
}

/**
 * Compact architectural plaque for the underlying project evidence.
 */
function ProjectSpecDrawer({
  project,
  isOpen,
  onToggle,
  compact = false,
  className = '',
  entryProgress,
  exitProgress,
  entryStart = 0,
  entryEnd = 0.2,
  exitStart,
  exitEnd,
  animate = false
}) {
  const specX = useReversibleStageMotion(entryProgress, exitProgress, {
    entryStart,
    entryEnd,
    from: 24,
    settled: 0,
    exitStart,
    exitEnd,
    exitTo: -36
  });
  const specOpacity = useReversibleStageMotion(entryProgress, exitProgress, {
    entryStart,
    entryEnd,
    from: 0,
    settled: 1,
    exitStart,
    exitEnd,
    exitTo: 0
  });

  return (
    <motion.div
      className={`w-full ${className}`}
      style={animate ? { x: specX, opacity: specOpacity } : undefined}
    >
      <div className="cc-spec-plaque">
        <span className="cc-spec-kicker">{project.metric}</span>
        <a
          href={project.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="cc-spec-name"
          aria-label={`Inspect ${project.title} source on GitHub`}
        >
          <GitBranch className="w-3.5 h-3.5 text-[#C1121F]" />
          <span>{project.title}</span>
          <ExternalLink className="w-3 h-3 text-[#B59B7D]" />
        </a>

        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          className="cc-spec-toggle ml-auto inline-flex items-center gap-1.5"
        >
          <ChevronDown
            className={`w-3.5 h-3.5 text-[#C1121F] transition-transform duration-200 ${
              isOpen ? 'rotate-180' : ''
            }`}
          />
          <span>{isOpen ? 'HIDE SPEC' : 'INSPECT SPEC'}</span>
        </button>
      </div>

      {isOpen && (
        <div className="cc-spec-drawer-inline">
          {!compact && <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#B59B7D] m-0 mb-1">{project.tagline}</p>}
          <p className="cc-spec-summary mb-2.5">{project.desc}</p>
          <div className="flex flex-wrap items-center gap-1.5">
            {project.tech.map((t) => (
              <span key={t} className="forge-tech-pill">
                {t}
              </span>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}

/**
 * Narrow vertical crimson threshold sweep crossing the viewport smoothly during Stage B
 * of each chamber shift. Peaks mid-transition and stays invisible during rest plateaus.
 */
function ShiftThresholdBeam({ band, progress }) {
  const [start, end] = band;
  const mid = (start + end) * 0.5;
  const [opIn, opOut] = clampScrollRange([start, mid, end], [0, 0.52, 0]);
  const [xIn, xOut] = clampScrollRange([start, end], [240, -240]);

  const opacity = useTransform(progress, opIn, opOut);
  const x = useTransform(progress, xIn, xOut);

  return (
    <motion.div
      className="op-shift-threshold-light"
      style={{ opacity, x }}
      aria-hidden="true"
    />
  );
}

/**
 * ExecutionOperation — "THE CHAMBER SHIFT"
 *
 * Four full-viewport horizontal chapters driven by one master scroll timeline:
 * - Chamber 01: Asymmetric 40/60 — Investigator's Lens
 * - Chamber 02: Wide Top/Center/Bottom — Mechanical Relay
 * - Chamber 03: Reversed 65/35 — Forged Core (Exploded Assembly)
 * - Chamber 04: Three-Region Inspection Chamber — Verification Instrument
 */
export default function ExecutionOperation({ stages = [] }) {
  const containerRef = useRef(null);
  const introBandRef = useRef(null);
  const runwayRef = useRef(null);
  const stickyRootRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const sceneRefs = useRef([]);

  const shouldReduceMotion = useReducedMotion();
  const [activeStage, setActiveStage] = useState(0);
  const [verificationId, setVerificationId] = useState('gate3');
  const [covenantStageId, setCovenantStageId] = useState('bridge');
  const [covenantInspecting, setCovenantInspecting] = useState(false);
  const [covenantSweepKey, setCovenantSweepKey] = useState(0);
  const [engineModuleId, setEngineModuleId] = useState('core');
  const [engineActive, setEngineActive] = useState(false);
  const [enginePulseKey, setEnginePulseKey] = useState(0);
  const [engineResetKey, setEngineResetKey] = useState(0);
  const ch3AwakenedRef = useRef(false);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [metrics, setMetrics] = useState({ viewportWidth: 0, maxTranslateX: 0, runwayHeight: null });
  const [expandedBriefs, setExpandedBriefs] = useState(() => ({
    0: false,
    1: false,
    2: false,
    3: false
  }));

  const triggerContractInspection = useCallback(() => {
    setCovenantInspecting((prev) => {
      const next = !prev;
      if (next) setCovenantSweepKey((k) => k + 1);
      return next;
    });
  }, []);

  const handleSelectCovenantStage = useCallback((id) => {
    setCovenantStageId(id);
    setCovenantInspecting(true);
    setCovenantSweepKey((k) => k + 1);
  }, []);

  const handleToggleEngine = useCallback(() => {
    setEngineActive((prev) => {
      const next = !prev;
      if (next) setEnginePulseKey((k) => k + 1);
      return next;
    });
  }, []);

  const handleSelectEngineModule = useCallback((id) => {
    setEngineModuleId(id);
  }, []);

  // Gentle arrival kinetic wake when entering Chamber 03 without overriding manual controls
  useEffect(() => {
    if (activeStage === 2 && !ch3AwakenedRef.current && !shouldReduceMotion) {
      ch3AwakenedRef.current = true;
      setEnginePulseKey((k) => k + 1);
    }
  }, [activeStage, shouldReduceMotion]);

  const schedule = useMemo(() => buildChamberSchedule(stages.length), [stages.length]);
  const isPinnedMode = isDesktop && !shouldReduceMotion && metrics.maxTranslateX > 0;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = () => setIsDesktop(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const measureTrack = useCallback(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    if (!isDesktop || shouldReduceMotion) {
      setMetrics((prev) =>
        prev.viewportWidth === 0 && prev.maxTranslateX === 0 && prev.runwayHeight === null
          ? prev
          : { viewportWidth: 0, maxTranslateX: 0, runwayHeight: null }
      );
      return;
    }

    const viewportWidth = Math.max(1, Math.round(viewport.clientWidth));
    const maxTranslateX = Math.max(0, viewportWidth * Math.max(0, stages.length - 1));
    const vh = window.innerHeight || 800;
    const runwayHeight = maxTranslateX > 0 ? Math.round(vh + maxTranslateX) : null;
    setMetrics((prev) =>
      prev.viewportWidth === viewportWidth &&
      prev.maxTranslateX === maxTranslateX &&
      prev.runwayHeight === runwayHeight
        ? prev
        : { viewportWidth, maxTranslateX, runwayHeight }
    );
  }, [isDesktop, shouldReduceMotion, stages.length]);

  useEffect(() => {
    const rafId = requestAnimationFrame(measureTrack);
    let cancelled = false;

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) measureTrack();
      });
    }

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('load', measureTrack, { passive: true });
      return () => {
        cancelled = true;
        cancelAnimationFrame(rafId);
        window.removeEventListener('load', measureTrack);
      };
    }

    const ro = new ResizeObserver(() => measureTrack());
    if (viewportRef.current) ro.observe(viewportRef.current);
    if (trackRef.current) ro.observe(trackRef.current);
    window.addEventListener('resize', measureTrack, { passive: true });
    window.addEventListener('load', measureTrack, { passive: true });

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('resize', measureTrack);
      window.removeEventListener('load', measureTrack);
    };
  }, [measureTrack, stages.length, expandedBriefs]);

  const { scrollYProgress: introScrollProgress } = useScroll({
    target: introBandRef,
    offset: ['start 95%', 'center 44%']
  });

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ['start start', 'end end']
  });

  const { scrollYProgress: chamberOneEntry } = useScroll({
    target: runwayRef,
    offset: ['start 88%', 'start 6%']
  });

  const trackOutput = useMemo(
    () => schedule.trackNormalized.map((n) => n * (isPinnedMode ? metrics.maxTranslateX : 0)),
    [schedule.trackNormalized, isPinnedMode, metrics.maxTranslateX]
  );

  const x = useTransform(scrollYProgress, schedule.trackInput, trackOutput);

  const resolveStageIndex = useCallback(
    (progress) => {
      const midpoints = schedule.shiftMidpoints;
      let idx = 0;
      for (let i = 0; i < midpoints.length; i++) {
        if (progress >= midpoints[i]) idx = i + 1;
      }
      return Math.min(Math.max(0, stages.length - 1), idx);
    },
    [schedule.shiftMidpoints, stages.length]
  );

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (!isPinnedMode || stages.length < 2) return;
    const nextIdx = resolveStageIndex(latest);
    setActiveStage((prev) => (prev === nextIdx ? prev : nextIdx));
  });

  // Sync active stage immediately on mid-section page reload or layout resize
  useEffect(() => {
    if (!isPinnedMode || stages.length < 2) return;
    const rafId = requestAnimationFrame(() => {
      const nextIdx = resolveStageIndex(scrollYProgress.get());
      setActiveStage((prev) => (prev === nextIdx ? prev : nextIdx));
    });
    return () => cancelAnimationFrame(rafId);
  }, [isPinnedMode, metrics.runwayHeight, resolveStageIndex, scrollYProgress, stages.length]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof window === 'undefined') return;
    let inView = false;
    const syncPaused = () => {
      el.classList.toggle('op-chapter-paused', !inView || document.hidden);
    };
    syncPaused();
    document.addEventListener('visibilitychange', syncPaused);

    let io = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          inView = Boolean(entries[0]?.isIntersecting);
          syncPaused();
        },
        { rootMargin: '120px 0px', threshold: 0.01 }
      );
      io.observe(el);
    } else {
      inView = true;
      syncPaused();
    }
    return () => {
      if (io) io.disconnect();
      document.removeEventListener('visibilitychange', syncPaused);
    };
  }, []);

  useEffect(() => {
    if (isPinnedMode) return;
    const viewport = viewportRef.current;
    const scenes = sceneRefs.current.filter(Boolean);
    if (!viewport || !scenes.length || typeof IntersectionObserver === 'undefined') return;

    const ratios = new Map();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const idx = Number(entry.target.dataset.stageIndex);
          ratios.set(idx, entry.isIntersecting ? entry.intersectionRatio : 0);
        });
        let bestIdx = -1;
        let bestRatio = 0;
        ratios.forEach((r, idx) => {
          if (r > bestRatio) {
            bestRatio = r;
            bestIdx = idx;
          }
        });
        if (bestIdx >= 0) {
          setActiveStage((prev) => (prev === bestIdx ? prev : bestIdx));
        }
      },
      { root: viewport, threshold: [0.2, 0.5, 0.75] }
    );
    scenes.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [isPinnedMode, stages.length]);

  const jumpToStage = (idx) => {
    const clamped = Math.max(0, Math.min(stages.length - 1, idx));
    setActiveStage(clamped);

    if (isPinnedMode && runwayRef.current) {
      const rect = runwayRef.current.getBoundingClientRect();
      const runwayTop = rect.top + window.scrollY;
      const scrollableSpan = Math.max(0, runwayRef.current.offsetHeight - window.innerHeight) || metrics.maxTranslateX;
      const targetProgress = schedule.settleTargets[clamped] ?? 0;
      const targetY = runwayTop + targetProgress * scrollableSpan;
      window.scrollTo({
        top: targetY,
        behavior: shouldReduceMotion ? 'auto' : 'smooth'
      });
      return;
    }

    const sceneEl = sceneRefs.current[clamped];
    if (sceneEl) {
      sceneEl.scrollIntoView({
        behavior: shouldReduceMotion ? 'auto' : 'smooth',
        inline: 'start',
        block: 'nearest'
      });
    }
  };

  const handleRailKeyDown = (e, idx) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      jumpToStage(idx + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      jumpToStage(idx - 1);
    }
  };

  const toggleBrief = (idx) => {
    setExpandedBriefs((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const activeCheckpoint =
    VERIFICATION_CHECKPOINTS.find((c) => c.id === verificationId) || VERIFICATION_CHECKPOINTS[2];

  const introSweepY = useTransform(introScrollProgress, [0, 1], [16, -14]);
  const introVeilOpacity = useTransform(introScrollProgress, [0, 0.25, 1], [0.22, 0.72, 1]);

  return (
    <div ref={containerRef} id="execution-operation" className="op-chapter-root">
      <div className="op-chapter-atmosphere" aria-hidden="true" />

      {/* ─── 1. THE CONTINENTAL SANCTUM — EXHIBITION INTRODUCTION ─── */}
      <div className="op-sanctum-section">
        {/* Layered Architectural Nero Marquina & Brass Exhibition Environment */}
        <div className="op-sanctum-backdrop" aria-hidden="true">
          <picture className="op-sanctum-bg-picture">
            <source media="(max-width: 767px)" srcSet={`${import.meta.env.BASE_URL}execution-core/sanctum_backdrop_mobile.webp`} />
            <img
              src={`${import.meta.env.BASE_URL}execution-core/sanctum_backdrop.webp`}
              alt=""
              className="op-sanctum-bg-img"
              decoding="async"
            />
          </picture>
          <motion.div
            className="op-sanctum-parallax-layer"
            style={shouldReduceMotion ? undefined : { y: introSweepY, opacity: introVeilOpacity }}
          >
            <img
              src={`${import.meta.env.BASE_URL}execution-core/sanctum_pillars_overlay.webp`}
              alt=""
              className="op-sanctum-pillars-img"
              decoding="async"
            />
          </motion.div>
          <div className="op-sanctum-readability-shield" />
          <div className="op-sanctum-ambient-sheen" />
        </div>

        <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
          <header ref={introBandRef} className="op-intro-band">
            <div className="op-intro-grid">
              <div className="op-intro-copy flex flex-col items-start">
                <div className="flex items-center gap-3 font-mono text-xs tracking-[0.26em] uppercase text-[#888888] mb-4">
                  <span className="w-2 h-2 bg-[#C41E37]" />
                  <span>THE FOUR CHAMBERS</span>
                  <span className="text-[#3d424d]">//</span>
                  <span className="text-[#cbd5e1]">FROM CONCEPT TO EXECUTION</span>
                </div>

                <motion.h3
                  initial={shouldReduceMotion ? false : { opacity: 0.15, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: 0.2 }}
                  transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  className="op-intro-title m-0"
                >
                  <span className="block op-intro-silver">FROM CONCEPT TO</span>
                  <span className="block op-intro-crimson">EXECUTION</span>
                </motion.h3>

                <p className="op-intro-subtitle mt-4 mb-0">
                  A REPEATABLE PROCESS OF BUILDING, TESTING, AND REFINING SYSTEMS.
                </p>
              </div>

              <div className="op-intro-stage-col">
                <ContinentalExecutionCore
                  scrollProgress={introScrollProgress}
                  reducedMotion={Boolean(shouldReduceMotion)}
                />
              </div>
            </div>
          </header>
        </div>
      </div>

      {/* ─── 2. HORIZONTAL FOUR CHAMBERS ─── */}
      <div
        ref={runwayRef}
        className={`op-h-runway ${isPinnedMode ? 'is-pinned' : ''}`}
        style={isPinnedMode && metrics.runwayHeight ? { height: `${metrics.runwayHeight}px` } : undefined}
      >
        <div ref={stickyRootRef} className="op-h-sticky">
          {/* Unobtrusive 4-Stage Intelligence Terminal Navigation Bar */}
          <div className="op-rail-bar">
            <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <nav
                  aria-label="Four stages of engineering"
                  className="flex flex-wrap items-center gap-2"
                >
                  {stages.map((st, idx) => {
                    const isActive = activeStage === idx;
                    return (
                      <button
                        key={st.num}
                        type="button"
                        onClick={() => jumpToStage(idx)}
                        onKeyDown={(e) => handleRailKeyDown(e, idx)}
                        aria-current={isActive ? 'step' : undefined}
                        className={`op-rail-step ${isActive ? 'is-active' : ''}`}
                      >
                        <span className="op-rail-step-num">{st.num}</span>
                        <span className="hidden sm:inline">{st.title}</span>
                        <span className="op-rail-step-indicator" aria-hidden="true" />
                      </button>
                    );
                  })}
                </nav>

                <div className="flex items-center gap-2 font-mono text-xs tracking-[0.18em] uppercase text-[#94a3b8]">
                  <button
                    type="button"
                    onClick={() => jumpToStage(activeStage - 1)}
                    disabled={activeStage === 0}
                    aria-label="Previous engineering stage"
                    className="op-rail-nav-btn"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-1.5 text-[#F4F4F5]">
                    {stages[activeStage]?.num || '01'} <span className="text-[#475569]">/</span> 0{stages.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => jumpToStage(activeStage + 1)}
                    disabled={activeStage === stages.length - 1}
                    aria-label="Next engineering stage"
                    className="op-rail-nav-btn"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="op-rail-track" aria-hidden="true">
                <motion.div
                  className="op-rail-fill"
                  style={{
                    scaleX: isPinnedMode
                      ? scrollYProgress
                      : (activeStage + 1) / Math.max(1, stages.length)
                  }}
                />
              </div>
            </div>
          </div>

          {/* Horizontal Track Viewport */}
          <div
            ref={viewportRef}
            className={`op-h-viewport ${!isPinnedMode ? 'is-native-scroll' : ''}`}
            style={
              isPinnedMode && metrics.viewportWidth > 0
                ? { '--op-viewport-w': `${metrics.viewportWidth}px` }
                : undefined
            }
          >
            <div className="op-h-bus" aria-hidden="true" />

            {/* Continuous 3-tier dust particle & cursor parallax simulation spanning all 4 chambers */}
            <AtmosphereLayer
              stickyRootRef={stickyRootRef}
              viewportRef={viewportRef}
              scrollProgress={scrollYProgress}
              schedule={schedule}
              activeStage={activeStage}
              isPinnedMode={isPinnedMode}
              reducedMotion={Boolean(shouldReduceMotion)}
            />

            {/* Narrow crimson architectural transition sweep active only during Stage B shifts */}
            {isPinnedMode &&
              schedule.shiftBands.map((band, bandIdx) => (
                <ShiftThresholdBeam
                  key={`shift-beam-${bandIdx}`}
                  band={band}
                  progress={scrollYProgress}
                />
              ))}

            <motion.div
              ref={trackRef}
              className="op-h-track"
              style={
                isPinnedMode
                  ? {
                      x,
                      width: metrics.viewportWidth > 0 ? `${metrics.viewportWidth * stages.length}px` : undefined,
                    }
                  : undefined
              }
            >
              {stages.map((stage, idx) => {
                const isActive = activeStage === idx;
                const isBriefOpen = Boolean(expandedBriefs[idx]);
                const timing = schedule.chambers[idx];

                const entryProgress = idx === 0 ? chamberOneEntry : scrollYProgress;
                const exitProgress = scrollYProgress;
                const entryStart = idx === 0 ? 0.0 : timing.emergeStart;
                const entryEnd = idx === 0 ? 0.90 : timing.settleAt;
                const span = Math.max(0.01, entryEnd - entryStart);

                // Deterministic entrance windows inside chapter timeline (settle cleanly at 100% span)
                const assetStart = entryStart + span * 0.42;
                const assetEnd = entryStart + span * 0.88;
                const specStart = entryStart + span * 0.68;
                const specEnd = entryEnd;

                // Coordinated horizontal exit recession (controls first, then narrative/title, then artifact)
                const hasExit = idx < stages.length - 1;
                const outStart = timing.disengageStart;
                const outEnd = timing.disengageEnd;
                const outSpan = Math.max(0.01, outEnd - outStart);
                const specExitStart = hasExit ? outStart : undefined;
                const specExitEnd = hasExit ? outStart + outSpan * 0.72 : undefined;
                const titleExitStart = hasExit ? outStart + outSpan * 0.14 : undefined;
                const titleExitEnd = hasExit ? outEnd : undefined;
                const assetExitStart = hasExit ? outStart + outSpan * 0.18 : undefined;
                const assetExitEnd = hasExit ? outEnd : undefined;

                const narrative = splitNarrativeParts(stage.philosophy);

                return (
                  <article
                    key={stage.num}
                    id={`operation-stage-${stage.num}`}
                    data-stage-index={idx}
                    ref={(el) => {
                      sceneRefs.current[idx] = el;
                    }}
                    className={`op-h-scene ${isActive ? 'is-active' : ''}`}
                  >
                    <ChamberEnvironment
                      index={idx}
                      isActive={isActive}
                      timing={timing}
                      scrollProgress={scrollYProgress}
                      pinned={isPinnedMode}
                      reducedMotion={Boolean(shouldReduceMotion)}
                    />
                    <ChamberSceneContent
                      index={idx}
                      total={stages.length}
                      timing={timing}
                      progress={scrollYProgress}
                      pinned={isPinnedMode}
                      reducedMotion={Boolean(shouldReduceMotion)}
                    >
                      {/* ── CHAMBER 01: INVESTIGATION ARCHIVE (44% NARRATIVE / 56% DOSSIER) ── */}
                      {idx === 0 && (
                        <div className="cc-grid-ch1">
                          <div className="flex flex-col items-start gap-4">
                            <CinematicChapterTitle
                              num="01"
                              chamberTag="CHAMBER 01"
                              subtitleTag="INVESTIGATION"
                              lines={['IDENTIFY THE', 'PROBLEM']}
                              entryProgress={entryProgress}
                              entryStart={entryStart}
                              entryEnd={entryEnd}
                              exitProgress={exitProgress}
                              exitStart={titleExitStart}
                              exitEnd={titleExitEnd}
                              hasExit={hasExit}
                              animate={isPinnedMode}
                              reducedMotion={Boolean(shouldReduceMotion)}
                            />

                            <HorizontalTextReveal
                              entryProgress={entryProgress}
                              entryStart={entryStart}
                              entryEnd={entryEnd}
                              exitProgress={exitProgress}
                              exitStart={specExitStart}
                              exitEnd={specExitEnd}
                              hasExit={hasExit}
                              animate={isPinnedMode}
                              reducedMotion={Boolean(shouldReduceMotion)}
                              startFraction={0.35}
                              endFraction={0.72}
                              exitStartFraction={0.08}
                              exitEndFraction={0.76}
                            >
                              <EditorialStatement quote={narrative.quote} body={narrative.body} />
                            </HorizontalTextReveal>

                            <ProjectSpecDrawer
                              project={stage.project}
                              isOpen={isBriefOpen}
                              onToggle={() => toggleBrief(idx)}
                              entryProgress={entryProgress}
                              exitProgress={exitProgress}
                              entryStart={specStart}
                              entryEnd={specEnd}
                              exitStart={specExitStart}
                              exitEnd={specExitEnd}
                              animate={isPinnedMode}
                            />
                          </div>

                          <div className="cc-artifact-ch1">
                            <ChamberAssetFrame
                              entryProgress={entryProgress}
                              exitProgress={exitProgress}
                              entryStart={assetStart}
                              entryEnd={assetEnd}
                              exitStart={assetExitStart}
                              exitEnd={assetExitEnd}
                              animate={isPinnedMode}
                            >
                              <ErrorBoundary fallbackLabel="Living Dossier temporarily unavailable.">
                                <LivingDossier
                                  isActive={isActive}
                                  reducedMotion={Boolean(shouldReduceMotion)}
                                  entryProgress={entryProgress}
                                  animateReveal={isPinnedMode}
                                />
                              </ErrorBoundary>
                            </ChamberAssetFrame>
                          </div>
                        </div>
                      )}

                      {/* ── CHAMBER 02: PRIVATE ARCHITECT'S STUDY (45% NARRATIVE / 55% COVENANT) ── */}
                      {idx === 1 && (() => {
                        const activeCovenantStage =
                          COVENANT_STAGES.find((item) => item.id === covenantStageId) || COVENANT_STAGES[1];
                        return (
                          <div className="cc-stack-ch2">
                            <div className="cc-grid-ch2">
                              <div className="flex flex-col items-start gap-4">
                                <CinematicChapterTitle
                                  num="02"
                                  chamberTag="CHAMBER 02"
                                  subtitleTag="ARCHITECTURE"
                                  lines={['DESIGN THE', 'ARCHITECTURE']}
                                  entryProgress={entryProgress}
                                  entryStart={entryStart}
                                  entryEnd={entryEnd}
                                  exitProgress={exitProgress}
                                  exitStart={titleExitStart}
                                  exitEnd={titleExitEnd}
                                  hasExit={hasExit}
                                  animate={isPinnedMode}
                                  reducedMotion={Boolean(shouldReduceMotion)}
                                />

                                <HorizontalTextReveal
                                  entryProgress={entryProgress}
                                  entryStart={entryStart}
                                  entryEnd={entryEnd}
                                  exitProgress={exitProgress}
                                  exitStart={specExitStart}
                                  exitEnd={specExitEnd}
                                  hasExit={hasExit}
                                  animate={isPinnedMode}
                                  reducedMotion={Boolean(shouldReduceMotion)}
                                  startFraction={0.35}
                                  endFraction={0.72}
                                  exitStartFraction={0.08}
                                  exitEndFraction={0.76}
                                >
                                  <EditorialStatement quote={narrative.quote} body={narrative.body} />
                                </HorizontalTextReveal>

                                <HorizontalTextReveal
                                  entryProgress={entryProgress}
                                  entryStart={entryStart}
                                  entryEnd={entryEnd}
                                  exitProgress={exitProgress}
                                  exitStart={specExitStart}
                                  exitEnd={specExitEnd}
                                  hasExit={hasExit}
                                  animate={isPinnedMode}
                                  reducedMotion={Boolean(shouldReduceMotion)}
                                  startFraction={0.62}
                                  endFraction={0.94}
                                >
                                  <button
                                    type="button"
                                    onClick={triggerContractInspection}
                                    aria-pressed={covenantInspecting}
                                    className={`op-ch2-inspect-cta ${covenantInspecting ? 'is-inspecting' : ''}`}
                                  >
                                    <span className="op-ch2-cta-pip" aria-hidden="true" />
                                    <span>
                                      {covenantInspecting ? 'END CONTRACT INSPECTION' : 'INSPECT THE CONTRACT'}
                                    </span>
                                  </button>
                                </HorizontalTextReveal>
                              </div>

                              <div className="cc-artifact-ch2">
                                <ChamberAssetFrame
                                  entryProgress={entryProgress}
                                  exitProgress={exitProgress}
                                  entryStart={assetStart}
                                  entryEnd={assetEnd}
                                  exitStart={assetExitStart}
                                  exitEnd={assetExitEnd}
                                  animate={isPinnedMode}
                                >
                                  <ErrorBoundary fallbackLabel="Architect's Covenant temporarily unavailable.">
                                    <ArchitectCovenant
                                      isActive={isActive}
                                      reducedMotion={Boolean(shouldReduceMotion)}
                                      selectedId={covenantStageId}
                                      onSelectStage={handleSelectCovenantStage}
                                      inspecting={covenantInspecting}
                                      onCloseInspect={() => setCovenantInspecting(false)}
                                      sweepKey={covenantSweepKey}
                                      entryProgress={entryProgress}
                                      exitProgress={exitProgress}
                                      entryStart={assetStart}
                                      entryEnd={assetEnd}
                                      exitStart={assetExitStart}
                                      exitEnd={assetExitEnd}
                                      animateReveal={isPinnedMode}
                                    />
                                  </ErrorBoundary>
                                </ChamberAssetFrame>
                              </div>
                            </div>

                            <HorizontalTextReveal
                              className="op-ch2-ledger"
                              entryProgress={entryProgress}
                              entryStart={entryStart}
                              entryEnd={entryEnd}
                              exitProgress={exitProgress}
                              exitStart={specExitStart}
                              exitEnd={specExitEnd}
                              hasExit={hasExit}
                              animate={isPinnedMode}
                              reducedMotion={Boolean(shouldReduceMotion)}
                              startFraction={0.68}
                              endFraction={0.98}
                            >
                              <div className="op-ch2-ledger-nav" role="group" aria-label="Inspect architecture contract stages">
                                {COVENANT_STAGES.map((item, sIdx) => {
                                  const isSelected = covenantStageId === item.id;
                                  return (
                                    <button
                                      key={item.id}
                                      type="button"
                                      aria-pressed={isSelected}
                                      onClick={() => handleSelectCovenantStage(item.id)}
                                      onKeyDown={(e) => {
                                        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                                          e.preventDefault();
                                          handleSelectCovenantStage(
                                            COVENANT_STAGES[(sIdx + 1) % COVENANT_STAGES.length].id
                                          );
                                        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                                          e.preventDefault();
                                          handleSelectCovenantStage(
                                            COVENANT_STAGES[(sIdx - 1 + COVENANT_STAGES.length) % COVENANT_STAGES.length].id
                                          );
                                        }
                                      }}
                                      className={`op-ch2-ledger-stop ${isSelected ? 'is-selected' : ''}`}
                                    >
                                      <span className="op-ch2-ledger-left">
                                        <span className="op-ch2-ledger-roman">{item.index}</span>
                                        <span>{item.name}</span>
                                      </span>
                                      <span className="op-ch2-ledger-role">{item.role}</span>
                                    </button>
                                  );
                                })}
                              </div>

                              <div className="op-ch2-plinth-row">
                                <div className="op-ch2-clause-panel" aria-live="polite">
                                  <span className="op-ch2-clause-meta">
                                    STAGE {activeCovenantStage.index} // {activeCovenantStage.role}{' '}
                                    {covenantInspecting ? '· CONTRACT UNDER INSPECTION' : '· CONTRACT BOUNDARY'}
                                  </span>
                                  <p className="op-ch2-clause-body">{activeCovenantStage.detail}</p>
                                </div>

                                <div className="op-ch2-spec-slot">
                                  <ProjectSpecDrawer
                                    project={stage.project}
                                    isOpen={isBriefOpen}
                                    onToggle={() => toggleBrief(idx)}
                                    className="op-ch2-project-spec"
                                    entryProgress={entryProgress}
                                    exitProgress={exitProgress}
                                    entryStart={specStart}
                                    entryEnd={specEnd}
                                    exitStart={specExitStart}
                                    exitEnd={specExitEnd}
                                    animate={isPinnedMode}
                                    compact
                                  />
                                </div>
                              </div>
                            </HorizontalTextReveal>
                          </div>
                        );
                      })()}

                      {/* ── CHAMBER 03: THE MECHANICAL WORKSHOP (60% ENGINE / 40% NARRATIVE) ── */}
                      {idx === 2 && (() => {
                        const activeEngineModule =
                          MODULAR_ENGINE_MODULES.find((item) => item.id === engineModuleId) ||
                          MODULAR_ENGINE_MODULES[4];
                        return (
                          <div className="cc-stack-ch3">
                            <div className="cc-grid-ch3">
                              <div className="cc-engine-prominent">
                                <ChamberAssetFrame
                                  entryProgress={entryProgress}
                                  exitProgress={exitProgress}
                                  entryStart={assetStart}
                                  entryEnd={assetEnd}
                                  exitStart={assetExitStart}
                                  exitEnd={assetExitEnd}
                                  animate={isPinnedMode}
                                  enterX={-24}
                                  enterRotateY={0}
                                  exitX={14}
                                  exitRotateY={0}
                                >
                                  <ErrorBoundary fallbackLabel="Modular Execution Engine temporarily unavailable.">
                                    <ModularExecutionEngine
                                      isActive={isActive}
                                      reducedMotion={Boolean(shouldReduceMotion)}
                                      selectedModuleId={engineModuleId}
                                      onSelectModule={handleSelectEngineModule}
                                      systemActive={engineActive}
                                      pulseKey={enginePulseKey}
                                      resetKey={engineResetKey}
                                      onResetView={() => setEngineResetKey((k) => k + 1)}
                                    />
                                  </ErrorBoundary>
                                </ChamberAssetFrame>
                              </div>

                              <div className="flex flex-col items-start gap-4">
                                <CinematicChapterTitle
                                  num="03"
                                  chamberTag="CHAMBER 03"
                                  subtitleTag="ENGINEERING"
                                  lines={['BUILD THE', 'SYSTEM']}
                                  sizeVariant="compact"
                                  entryProgress={entryProgress}
                                  entryStart={entryStart}
                                  entryEnd={entryEnd}
                                  exitProgress={exitProgress}
                                  exitStart={titleExitStart}
                                  exitEnd={titleExitEnd}
                                  hasExit={hasExit}
                                  animate={isPinnedMode}
                                  reducedMotion={Boolean(shouldReduceMotion)}
                                />

                                <HorizontalTextReveal
                                  entryProgress={entryProgress}
                                  entryStart={entryStart}
                                  entryEnd={entryEnd}
                                  exitProgress={exitProgress}
                                  exitStart={specExitStart}
                                  exitEnd={specExitEnd}
                                  hasExit={hasExit}
                                  animate={isPinnedMode}
                                  reducedMotion={Boolean(shouldReduceMotion)}
                                  startFraction={0.35}
                                  endFraction={0.72}
                                  exitStartFraction={0.08}
                                  exitEndFraction={0.76}
                                >
                                  <EditorialStatement quote={narrative.quote} body={narrative.body} />
                                </HorizontalTextReveal>

                                <HorizontalTextReveal
                                  className="cc-ch3-controls-bar"
                                  entryProgress={entryProgress}
                                  entryStart={entryStart}
                                  entryEnd={entryEnd}
                                  exitProgress={exitProgress}
                                  exitStart={specExitStart}
                                  exitEnd={specExitEnd}
                                  hasExit={hasExit}
                                  animate={isPinnedMode}
                                  reducedMotion={Boolean(shouldReduceMotion)}
                                  startFraction={0.65}
                                  endFraction={0.96}
                                >
                                  <button
                                    type="button"
                                    onClick={handleToggleEngine}
                                    aria-pressed={engineActive}
                                    className={`op-ch3-activate-btn ${engineActive ? 'is-energized' : ''}`}
                                  >
                                    <span className="op-ch3-activate-pip" aria-hidden="true" />
                                    <span>
                                      {engineActive ? 'SYSTEM OPERATIONAL // STANDBY' : 'INITIALIZE SYSTEM'}
                                    </span>
                                  </button>

                                  <span className={`op-ch3-state-tag ${engineActive ? 'is-energized' : ''}`}>
                                    {engineActive ? 'MODULAR CORE ONLINE' : 'CARTRIDGE BUS READY'}
                                  </span>
                                </HorizontalTextReveal>
                              </div>
                            </div>

                            <HorizontalTextReveal
                              className="op-ch3-lower"
                              entryProgress={entryProgress}
                              entryStart={entryStart}
                              entryEnd={entryEnd}
                              exitProgress={exitProgress}
                              exitStart={specExitStart}
                              exitEnd={specExitEnd}
                              hasExit={hasExit}
                              animate={isPinnedMode}
                              reducedMotion={Boolean(shouldReduceMotion)}
                              startFraction={0.70}
                              endFraction={1.0}
                            >
                              <div className="op-ch3-selector-row" role="group" aria-label="Select modular engine assembly">
                                {MODULAR_ENGINE_MODULES.map((modItem, mIdx) => {
                                  const isSelected = engineModuleId === modItem.id;
                                  return (
                                    <button
                                      key={modItem.id}
                                      type="button"
                                      aria-pressed={isSelected}
                                      onClick={() => handleSelectEngineModule(modItem.id)}
                                      onKeyDown={(e) => {
                                        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                                          e.preventDefault();
                                          handleSelectEngineModule(
                                            MODULAR_ENGINE_MODULES[(mIdx + 1) % MODULAR_ENGINE_MODULES.length].id
                                          );
                                        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                                          e.preventDefault();
                                          handleSelectEngineModule(
                                            MODULAR_ENGINE_MODULES[
                                              (mIdx - 1 + MODULAR_ENGINE_MODULES.length) % MODULAR_ENGINE_MODULES.length
                                            ].id
                                          );
                                        }
                                      }}
                                      className={`op-ch3-stop-btn ${isSelected ? 'is-selected' : ''}`}
                                    >
                                      <span className="op-ch3-stop-top">
                                        <span className="op-ch3-stop-num">{modItem.num}</span>
                                        <span>{modItem.shortName}</span>
                                      </span>
                                      <span className="op-ch3-stop-code">{modItem.code}</span>
                                    </button>
                                  );
                                })}
                              </div>

                              <div className="op-ch3-plinth-row">
                                <div className="op-ch3-detail-panel" aria-live="polite">
                                  <span className="op-ch3-detail-meta">
                                    {activeEngineModule.name} // {activeEngineModule.code}
                                  </span>
                                  <p className="op-ch3-detail-body">{activeEngineModule.detail}</p>
                                </div>

                                <div className="op-ch3-spec-slot">
                                  <ProjectSpecDrawer
                                    project={stage.project}
                                    isOpen={isBriefOpen}
                                    onToggle={() => toggleBrief(idx)}
                                    className="op-ch3-project-spec"
                                    entryProgress={entryProgress}
                                    exitProgress={exitProgress}
                                    entryStart={specStart}
                                    entryEnd={specEnd}
                                    exitStart={specExitStart}
                                    exitEnd={specExitEnd}
                                    animate={isPinnedMode}
                                    compact
                                  />
                                </div>
                              </div>
                            </HorizontalTextReveal>
                          </div>
                        );
                      })()}

                      {/* ── CHAMBER 04: THE VERIFICATION LABORATORY (46% NARRATIVE+GATES / 54% INSTRUMENT) ── */}
                      {idx === 3 && (
                        <div className="cc-grid-ch4">
                          <div className="cc-ch4-left">
                            <CinematicChapterTitle
                              num="04"
                              chamberTag="CHAMBER 04"
                              subtitleTag="VERIFICATION"
                              lines={['VALIDATE THE', 'RESULT']}
                              sizeVariant="compact"
                              entryProgress={entryProgress}
                              entryStart={entryStart}
                              entryEnd={entryEnd}
                              exitProgress={exitProgress}
                              hasExit={false}
                              animate={isPinnedMode}
                              reducedMotion={Boolean(shouldReduceMotion)}
                            />

                            <HorizontalTextReveal
                              entryProgress={entryProgress}
                              entryStart={entryStart}
                              entryEnd={entryEnd}
                              exitProgress={exitProgress}
                              hasExit={false}
                              animate={isPinnedMode}
                              reducedMotion={Boolean(shouldReduceMotion)}
                              startFraction={0.35}
                              endFraction={0.70}
                            >
                              <EditorialStatement quote={narrative.quote} body={narrative.body} />
                            </HorizontalTextReveal>

                            <HorizontalTextReveal
                              className="flex flex-col gap-2.5"
                              entryProgress={entryProgress}
                              entryStart={entryStart}
                              entryEnd={entryEnd}
                              exitProgress={exitProgress}
                              hasExit={false}
                              animate={isPinnedMode}
                              reducedMotion={Boolean(shouldReduceMotion)}
                              startFraction={0.68}
                              endFraction={0.96}
                            >
                              <div className="cc-ch4-checkpoints" role="group" aria-label="Select verification checkpoint">
                                {VERIFICATION_CHECKPOINTS.map((cp) => {
                                  const isSelected = verificationId === cp.id;
                                  return (
                                    <button
                                      key={cp.id}
                                      type="button"
                                      aria-pressed={isSelected}
                                      onClick={() => setVerificationId(cp.id)}
                                      className={`cc-checkpoint-tab ${isSelected ? 'is-active' : ''}`}
                                    >
                                      <span className="cc-checkpoint-code">{cp.label}</span>
                                      <span className="cc-checkpoint-name">{cp.name}</span>
                                    </button>
                                  );
                                })}
                              </div>

                              <div className="cc-ch4-explanation" aria-live="polite">
                                <p className="cc-ch4-explanation-title">
                                  {activeCheckpoint.label} // {activeCheckpoint.status}
                                </p>
                                <p className="cc-ch4-explanation-copy">{activeCheckpoint.detail}</p>
                              </div>
                            </HorizontalTextReveal>

                            <ProjectSpecDrawer
                              project={stage.project}
                              isOpen={isBriefOpen}
                              onToggle={() => toggleBrief(idx)}
                              entryProgress={entryProgress}
                              exitProgress={exitProgress}
                              entryStart={specStart}
                              entryEnd={specEnd}
                              animate={isPinnedMode}
                              compact
                            />
                          </div>

                          <div className="cc-artifact-ch4">
                            <ChamberAssetFrame
                              entryProgress={entryProgress}
                              exitProgress={exitProgress}
                              entryStart={assetStart}
                              entryEnd={assetEnd}
                              animate={isPinnedMode}
                            >
                              <ErrorBoundary fallbackLabel="Verification Instrument temporarily unavailable.">
                                <VerificationInstrumentAsset
                                  isActive={isActive}
                                  reducedMotion={Boolean(shouldReduceMotion)}
                                  selectedId={verificationId}
                                  onSelect={setVerificationId}
                                  entryProgress={entryProgress}
                                />
                              </ErrorBoundary>
                            </ChamberAssetFrame>
                          </div>
                        </div>
                      )}
                    </ChamberSceneContent>
                  </article>
                );
              })}
            </motion.div>
          </div>
        </div>
      </div>

      {/* ─── 3. THE CONTINENTAL ARSENAL — VERTICALLY SCROLLABLE WORKSHOP GALLERY ─── */}
      <ArsenalSection />
    </div>
  );
}
