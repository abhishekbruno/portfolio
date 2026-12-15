import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ChevronDown, ChevronLeft, ChevronRight, ExternalLink, GitBranch } from 'lucide-react';
import { IntroBlueprintScene } from './ExecutionVisuals';
import ChronicleNumeral from './ChronicleNumeral';
import LivingDossier from './LivingDossier';
import ArchitectCovenant from './ArchitectCovenant';
import { COVENANT_STAGES } from './covenantStages';
import LivingGyroscope from './gyroscope/LivingGyroscope';
import { GYROSCOPE_PARTS } from './gyroscope/gyroscopeStages';
import VerificationInstrumentAsset from './VerificationInstrumentAsset';
import ArsenalSection from '../arsenal/ArsenalSection';
import ChamberEnvironment from './ChamberEnvironment';
import { buildChamberSchedule, clampScrollRange } from './scrollRange';
import { VERIFICATION_CHECKPOINTS } from './verificationCheckpoints';

function lerpSegment(value, start, end, from, to) {
  if (end <= start) return value >= end ? to : from;
  const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
  return from + (to - from) * t;
}

/**
 * Combines reversible entry and exit progress cleanly without hook-order drift.
 * For Chapter 01, entryProgress tracks viewport arrival while exitProgress tracks
 * master pinned scroll; for Chapters 02-04, both track the master scroll timeline.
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

/**
 * Reversible scroll-driven falling character for chamber titles.
 */
function FallingChar({ char, index, total, progress, entryStart, entryEnd, isAccent, animate }) {
  const span = Math.max(0.01, entryEnd - entryStart);
  const charStart = entryStart + (index / Math.max(1, total - 1)) * (span * 0.48);
  const charEnd = Math.min(1, charStart + span * 0.52);

  const [yIn, yOut] = clampScrollRange([charStart, charEnd], [-36, 0]);
  const [rotIn, rotOut] = clampScrollRange([charStart, charEnd], [(index % 2 === 0 ? -1 : 1) * 3.6, 0]);
  const [opIn, opOut] = clampScrollRange([charStart, charEnd], [0.08, 1]);

  const y = useTransform(progress, yIn, yOut);
  const rotate = useTransform(progress, rotIn, rotOut);
  const opacity = useTransform(progress, opIn, opOut);

  if (!animate) {
    return (
      <span className={`op-falling-char ${isAccent ? 'is-crimson' : ''}`}>
        {char}
      </span>
    );
  }

  return (
    <motion.span
      style={{ y, rotate, opacity }}
      className={`op-falling-char ${isAccent ? 'is-crimson' : ''}`}
    >
      {char}
    </motion.span>
  );
}

/**
 * ChamberLabel — Eyebrow phase designation entering ahead of the title and receding on exit.
 */
function ChamberLabel({
  text,
  entryProgress,
  exitProgress,
  entryStart,
  entryEnd,
  exitStart,
  exitEnd,
  animate
}) {
  const y = useReversibleStageMotion(entryProgress, exitProgress, {
    entryStart,
    entryEnd,
    from: 10,
    settled: 0,
    exitStart,
    exitEnd,
    exitTo: -6
  });
  const x = useReversibleStageMotion(entryProgress, exitProgress, {
    entryStart,
    entryEnd,
    from: 0,
    settled: 0,
    exitStart,
    exitEnd,
    exitTo: -20
  });
  const opacity = useReversibleStageMotion(entryProgress, exitProgress, {
    entryStart,
    entryEnd,
    from: 0.14,
    settled: 1,
    exitStart,
    exitEnd,
    exitTo: 0.25
  });

  return (
    <motion.div
      style={animate ? { x, y, opacity } : undefined}
      className="op-phase-meta mb-1"
    >
      {text}
    </motion.div>
  );
}

/**
 * ChamberTitle — Semantic accessible heading + split reversible falling-letter assembly
 * + subtle Stage A horizontal disengage shift.
 */
function ChamberTitle({
  title,
  entryProgress,
  exitProgress,
  entryStart,
  entryEnd,
  exitStart,
  exitEnd,
  animate
}) {
  const words = title.split(' ');
  const totalChars = title.replace(/\s+/g, '').length;
  let runningIdx = 0;

  const hasExit = typeof exitStart === 'number' && typeof exitEnd === 'number' && exitEnd > exitStart;
  const [shiftIn, shiftOut] = clampScrollRange(
    hasExit ? [exitStart, exitEnd] : [0, 1],
    hasExit ? [0, -28] : [0, 0]
  );
  const [exitOpIn, exitOpOut] = clampScrollRange(
    hasExit ? [exitStart, exitEnd] : [0, 1],
    hasExit ? [1, 0.28] : [1, 1]
  );
  const exitX = useTransform(exitProgress, shiftIn, shiftOut);
  const exitOpacity = useTransform(exitProgress, exitOpIn, exitOpOut);

  return (
    <>
      <h4 className="sr-only">{title}</h4>
      <motion.div
        style={animate && hasExit ? { x: exitX, opacity: exitOpacity } : undefined}
        className="op-phase-title"
        aria-hidden="true"
      >
        {words.map((word, wIdx) => {
          const isLastWord = wIdx === words.length - 1;
          const chars = Array.from(word);
          return (
            <span key={`${word}-${wIdx}`} className="inline-block whitespace-nowrap mr-[0.26em] last:mr-0">
              {chars.map((ch, cIdx) => {
                const idx = runningIdx++;
                return (
                  <FallingChar
                    key={`${wIdx}-${cIdx}`}
                    char={ch}
                    index={idx}
                    total={totalChars}
                    progress={entryProgress}
                    entryStart={entryStart}
                    entryEnd={entryEnd}
                    isAccent={isLastWord}
                    animate={animate}
                  />
                );
              })}
            </span>
          );
        })}
      </motion.div>
    </>
  );
}

/**
 * ManuscriptNarrative — "THE UNDERWORLD MANUSCRIPT"
 * Staggered entry (featured statement -> crimson hairline -> body text)
 * and synchronized Stage A exit recession.
 */
function ManuscriptNarrative({
  text,
  entryProgress,
  exitProgress,
  leadStart,
  leadEnd,
  bodyStart,
  bodyEnd,
  exitStart,
  exitEnd,
  animate,
  compact = false,
  className = ''
}) {
  const dotIdx = text.indexOf('. ');
  const lead = dotIdx > 0 ? text.slice(0, dotIdx + 1) : text;
  const rest = dotIdx > 0 ? text.slice(dotIdx + 2) : '';

  const leadY = useReversibleStageMotion(entryProgress, exitProgress, {
    entryStart: leadStart,
    entryEnd: leadEnd,
    from: 14,
    settled: 0,
    exitStart,
    exitEnd,
    exitTo: -8
  });
  const leadOpacity = useReversibleStageMotion(entryProgress, exitProgress, {
    entryStart: leadStart,
    entryEnd: leadEnd,
    from: 0.14,
    settled: 1,
    exitStart,
    exitEnd,
    exitTo: 0.3
  });
  const ruleScaleX = useReversibleStageMotion(entryProgress, exitProgress, {
    entryStart: leadStart,
    entryEnd: leadEnd,
    from: 0.08,
    settled: 1,
    exitStart,
    exitEnd,
    exitTo: 0.35
  });
  const bodyY = useReversibleStageMotion(entryProgress, exitProgress, {
    entryStart: bodyStart,
    entryEnd: bodyEnd,
    from: 14,
    settled: 0,
    exitStart,
    exitEnd,
    exitTo: -11
  });
  const bodyOpacity = useReversibleStageMotion(entryProgress, exitProgress, {
    entryStart: bodyStart,
    entryEnd: bodyEnd,
    from: 0.14,
    settled: 1,
    exitStart,
    exitEnd,
    exitTo: 0.25
  });

  return (
    <div className={`op-manuscript-block ${className}`}>
      <motion.p
        style={animate ? { y: leadY, opacity: leadOpacity } : undefined}
        className={`op-manuscript-lead ${compact ? 'op-manuscript-lead--compact' : ''}`}
      >
        {lead}
      </motion.p>

      <motion.div
        style={animate ? { scaleX: ruleScaleX } : undefined}
        className="op-manuscript-rule"
        aria-hidden="true"
      />

      {rest && (
        <motion.p
          style={animate ? { y: bodyY, opacity: bodyOpacity } : undefined}
          className="op-manuscript-body"
        >
          {rest}
        </motion.p>
      )}
    </div>
  );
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
    return <div className="w-full">{children}</div>;
  }

  return (
    <div className="op-asset-perspective w-full">
      <motion.div style={{ x, scale, rotateY, opacity }} className="w-full">
        {children}
      </motion.div>
    </div>
  );
}

/** Scroll-scrubbed chamber container coordinating Stage A/B/C/D presence. */
function ChamberSceneContent({ children, index, total, timing, progress, pinned, reducedMotion }) {
  const inStart = timing?.inBand ? timing.inBand[0] : 0;
  const settleAt = timing?.settleAt ?? 0;
  const outStart = timing?.disengageStart ?? 1;
  const outEnd = timing?.outBand ? timing.outBand[1] : 1;

  let rawInput;
  let rawOp;
  let rawY;
  let rawScale;

  if (index === 0) {
    rawInput = [outStart, outEnd];
    rawOp = [1, 0.2];
    rawY = [0, -12];
    rawScale = [1, 0.985];
  } else if (index === total - 1) {
    rawInput = [inStart, settleAt];
    rawOp = [0.2, 1];
    rawY = [14, 0];
    rawScale = [0.985, 1];
  } else {
    rawInput = [inStart, settleAt, outStart, outEnd];
    rawOp = [0.2, 1, 1, 0.2];
    rawY = [14, 0, 0, -12];
    rawScale = [0.985, 1, 1, 0.985];
  }

  const [opIn, opOut] = clampScrollRange(rawInput, rawOp);
  const [yIn, yOut] = clampScrollRange(rawInput, rawY);
  const [scaleIn, scaleOut] = clampScrollRange(rawInput, rawScale);

  const opacity = useTransform(progress, opIn, opOut);
  const y = useTransform(progress, yIn, yOut);
  const scale = useTransform(progress, scaleIn, scaleOut);

  return (
    <motion.div
      className="op-scene-inner max-w-[1440px] mx-auto w-full"
      style={pinned && !reducedMotion ? { opacity, y, scale } : undefined}
    >
      {children}
    </motion.div>
  );
}

/**
 * Compact, deliberate disclosure for the underlying project specification.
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
  const specY = useReversibleStageMotion(entryProgress, exitProgress, {
    entryStart,
    entryEnd,
    from: 18,
    settled: 0,
    exitStart,
    exitEnd,
    exitTo: -12
  });
  const specOpacity = useReversibleStageMotion(entryProgress, exitProgress, {
    entryStart,
    entryEnd,
    from: 0.12,
    settled: 1,
    exitStart,
    exitEnd,
    exitTo: 0.22
  });

  return (
    <motion.div
      className={`op-project-spec w-full ${className}`}
      style={animate ? { y: specY, opacity: specOpacity } : undefined}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="op-spec-eyebrow">{project.title}</span>
          <span className="text-[#3d424d]">•</span>
          <span className="op-spec-metric">{project.metric}</span>
        </div>

        <div className="flex items-center gap-3">
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-mono text-[11px] tracking-wider uppercase text-[#cbd5e1] hover:text-[#DF2238] transition-colors"
            aria-label={`Inspect ${project.title} source on GitHub`}
          >
            <GitBranch className="w-3.5 h-3.5 text-[#C41E37]" />
            <span>SOURCE</span>
            <ExternalLink className="w-3 h-3" />
          </a>

          <button
            type="button"
            onClick={onToggle}
            aria-expanded={isOpen}
            className="op-brief-toggle"
          >
            <ChevronDown
              className={`w-3.5 h-3.5 text-[#C41E37] transition-transform duration-200 ${
                isOpen ? 'rotate-180' : ''
              }`}
            />
            <span>{isOpen ? 'HIDE SPEC' : 'INSPECT SPEC'}</span>
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="op-spec-drawer-body mt-2.5 pt-2.5 border-t border-[#222731]">
          {!compact && <p className="op-spec-tagline mt-0 mb-1.5">{project.tagline}</p>}
          <p className="op-spec-desc mb-2.5">{project.desc}</p>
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

/** Supporting checkpoint detail panel for Chamber 04 with synchronized Stage C reveal. */
function CheckpointSidePanel({
  activeCheckpoint,
  progress,
  entryStart,
  entryEnd,
  animate
}) {
  const [yIn, yOut] = clampScrollRange([entryStart, entryEnd], [18, 0]);
  const [opIn, opOut] = clampScrollRange([entryStart, entryEnd], [0.14, 1]);
  const y = useTransform(progress, yIn, yOut);
  const opacity = useTransform(progress, opIn, opOut);

  return (
    <motion.div
      style={animate ? { y, opacity } : undefined}
      className="lg:col-span-3 flex flex-col gap-3 border-l border-[#A9233A]/55 pl-5"
      aria-live="polite"
    >
      <span className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#B59B7D] font-semibold">
        {activeCheckpoint.label} // {activeCheckpoint.status}
      </span>
      <h5 className="font-serif text-2xl font-semibold text-[#E6DED3] m-0 leading-tight">
        {activeCheckpoint.name}
      </h5>
      <p className="font-body text-[15px] text-[#C4C0BD] leading-relaxed m-0">
        {activeCheckpoint.detail}
      </p>
      <div className="pt-2.5 border-t border-[#1b2028] font-mono text-[10px] tracking-[0.16em] uppercase text-[#B59B7D]/85">
        NON-LINEAR VALIDATION: FAILED CHECKS ROUTE BACK TO STAGE 02 / 03
      </div>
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
  const runwayRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const sceneRefs = useRef([]);

  const shouldReduceMotion = useReducedMotion();
  const [activeStage, setActiveStage] = useState(0);
  const [verificationId, setVerificationId] = useState('gate3');
  const [covenantStageId, setCovenantStageId] = useState('bridge');
  const [covenantInspecting, setCovenantInspecting] = useState(false);
  const [covenantSweepKey, setCovenantSweepKey] = useState(0);
  const [gyroPartId, setGyroPartId] = useState('core');
  const [gyroCoreActive, setGyroCoreActive] = useState(false);
  const [gyroPulseKey, setGyroPulseKey] = useState(0);
  const [gyroResetKey, setGyroResetKey] = useState(0);
  const ch3AwakenedRef = useRef(false);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [metrics, setMetrics] = useState({ maxTranslateX: 0, runwayHeight: null });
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

  const handleToggleGyroCore = useCallback(() => {
    setGyroCoreActive((prev) => {
      const next = !prev;
      if (next) setGyroPulseKey((k) => k + 1);
      return next;
    });
  }, []);

  const handleSelectGyroPart = useCallback((id) => {
    setGyroPartId(id);
  }, []);

  // Gentle arrival kinetic wake when entering Chamber 03 without overriding manual controls
  useEffect(() => {
    if (activeStage === 2 && !ch3AwakenedRef.current && !shouldReduceMotion) {
      ch3AwakenedRef.current = true;
      setGyroPulseKey((k) => k + 1);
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
        prev.maxTranslateX === 0 && prev.runwayHeight === null
          ? prev
          : { maxTranslateX: 0, runwayHeight: null }
      );
      return;
    }

    const maxTranslateX = Math.max(0, track.scrollWidth - viewport.clientWidth);
    const vh = window.innerHeight || 800;
    const runwayHeight = maxTranslateX > 0 ? Math.round(vh + maxTranslateX) : null;
    setMetrics((prev) =>
      prev.maxTranslateX === maxTranslateX && prev.runwayHeight === runwayHeight
        ? prev
        : { maxTranslateX, runwayHeight }
    );
  }, [isDesktop, shouldReduceMotion]);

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

  return (
    <div ref={containerRef} id="execution-operation" className="op-chapter-root">
      <div className="op-chapter-atmosphere" aria-hidden="true" />

      {/* ─── 1. COMPACT CINEMATIC INTRODUCTION ─── */}
      <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <header className="op-intro-band">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 flex flex-col items-start">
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

            <div className="lg:col-span-6">
              <IntroBlueprintScene reducedMotion={Boolean(shouldReduceMotion)} />
            </div>
          </div>
        </header>
      </div>

      {/* ─── 2. HORIZONTAL FOUR CHAMBERS ─── */}
      <div
        ref={runwayRef}
        className={`op-h-runway ${isPinnedMode ? 'is-pinned' : ''}`}
        style={isPinnedMode && metrics.runwayHeight ? { height: `${metrics.runwayHeight}px` } : undefined}
      >
        <div className="op-h-sticky">
          {/* Unobtrusive 4-Stage Progress Rail */}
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
                    className="p-1.5 border border-[#282C34] bg-[#0e1117]/80 text-[#cbd5e1] disabled:opacity-35 hover:border-[#C41E37] transition-colors cursor-pointer disabled:cursor-default"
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
                    className="p-1.5 border border-[#282C34] bg-[#0e1117]/80 text-[#cbd5e1] disabled:opacity-35 hover:border-[#C41E37] transition-colors cursor-pointer disabled:cursor-default"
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
          >
            <div className="op-h-bus" aria-hidden="true" />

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
              style={isPinnedMode ? { x } : undefined}
            >
              {stages.map((stage, idx) => {
                const isActive = activeStage === idx;
                const isBriefOpen = Boolean(expandedBriefs[idx]);
                const timing = schedule.chambers[idx];

                const entryProgress = idx === 0 ? chamberOneEntry : scrollYProgress;
                const exitProgress = scrollYProgress;
                const entryStart = idx === 0 ? 0.0 : timing.emergeStart;
                const entryEnd = idx === 0 ? 0.92 : timing.settleAt;
                const span = Math.max(0.01, entryEnd - entryStart);

                // Staggered Stage C entry sequence
                const numStart = entryStart;
                const numEnd = entryStart + span * 0.72;
                const labelStart = entryStart + span * 0.05;
                const labelEnd = entryStart + span * 0.52;
                const titleStart = entryStart + span * 0.1;
                const titleEnd = entryStart + span * 0.78;
                const leadStart = entryStart + span * 0.25;
                const leadEnd = entryStart + span * 0.82;
                const bodyStart = entryStart + span * 0.36;
                const bodyEnd = entryStart + span * 0.92;
                const specStart = entryStart + span * 0.45;
                const specEnd = entryEnd;
                const assetStart = entryStart + span * 0.18;
                const assetEnd = entryStart + span * 0.94;

                // Coordinated Stage A exit (recedes supporting details first, then body & title)
                const hasExit = idx < stages.length - 1;
                const outStart = timing.disengageStart;
                const outEnd = timing.disengageEnd;
                const outSpan = Math.max(0.01, outEnd - outStart);
                const specExitStart = hasExit ? outStart : undefined;
                const specExitEnd = hasExit ? outStart + outSpan * 0.72 : undefined;
                const bodyExitStart = hasExit ? outStart + outSpan * 0.08 : undefined;
                const bodyExitEnd = hasExit ? outStart + outSpan * 0.86 : undefined;
                const titleExitStart = hasExit ? outStart + outSpan * 0.12 : undefined;
                const titleExitEnd = hasExit ? outEnd : undefined;
                const assetExitStart = hasExit ? outStart + outSpan * 0.1 : undefined;
                const assetExitEnd = hasExit ? outEnd : undefined;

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
                      {/* ── CHAMBER 01: ASYMMETRIC 40% LEFT / 60% RIGHT (INVESTIGATOR'S LENS) ── */}
                      {idx === 0 && (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                          <div className="lg:col-span-5 flex flex-col items-start">
                            <div className="flex items-end gap-3 mb-2">
                              <ChronicleNumeral
                                num={stage.num}
                                progress={entryProgress}
                                entryStart={numStart}
                                entryEnd={numEnd}
                                exitProgress={exitProgress}
                                exitStart={titleExitStart}
                                exitEnd={titleExitEnd}
                                animate={isPinnedMode}
                                isActive={isActive}
                                reducedMotion={Boolean(shouldReduceMotion)}
                              />
                              <div className="pb-3">
                                <ChamberLabel
                                  text={`CHAMBER 01 // ${stage.phase}`}
                                  entryProgress={entryProgress}
                                  exitProgress={exitProgress}
                                  entryStart={labelStart}
                                  entryEnd={labelEnd}
                                  exitStart={titleExitStart}
                                  exitEnd={titleExitEnd}
                                  animate={isPinnedMode}
                                />
                                <ChamberTitle
                                  title={stage.title}
                                  entryProgress={entryProgress}
                                  exitProgress={exitProgress}
                                  entryStart={titleStart}
                                  entryEnd={titleEnd}
                                  exitStart={titleExitStart}
                                  exitEnd={titleExitEnd}
                                  animate={isPinnedMode}
                                />
                              </div>
                            </div>
                            <ManuscriptNarrative
                              text={stage.philosophy}
                              entryProgress={entryProgress}
                              exitProgress={exitProgress}
                              leadStart={leadStart}
                              leadEnd={leadEnd}
                              bodyStart={bodyStart}
                              bodyEnd={bodyEnd}
                              exitStart={bodyExitStart}
                              exitEnd={bodyExitEnd}
                              animate={isPinnedMode}
                              className="mt-2 mb-5"
                            />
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

                          <div className="lg:col-span-7">
                            <ChamberAssetFrame
                              entryProgress={entryProgress}
                              exitProgress={exitProgress}
                              entryStart={assetStart}
                              entryEnd={assetEnd}
                              exitStart={assetExitStart}
                              exitEnd={assetExitEnd}
                              animate={isPinnedMode}
                            >
                              <LivingDossier
                                isActive={isActive}
                                reducedMotion={Boolean(shouldReduceMotion)}
                                entryProgress={entryProgress}
                                animateReveal={isPinnedMode}
                              />
                            </ChamberAssetFrame>
                          </div>
                        </div>
                      )}

                      {/* ── CHAMBER 02: THE ARCHITECT'S COVENANT (40% MANIFESTO / 60% FOLIO / LOWER INSPECTION) ── */}
                      {idx === 1 && (() => {
                        const activeCovenantStage =
                          COVENANT_STAGES.find((item) => item.id === covenantStageId) || COVENANT_STAGES[1];
                        return (
                          <div className="op-ch2-layout">
                            <div className="op-ch2-editorial-grid">
                              {/* Left (~40% Desktop): Architectural Manifesto */}
                              <div className="op-ch2-manifesto">
                                <div className="op-ch2-title-row">
                                  <div className="op-ch2-num-slot">
                                    <ChronicleNumeral
                                      num={stage.num}
                                      progress={entryProgress}
                                      entryStart={numStart}
                                      entryEnd={numEnd}
                                      exitStart={titleExitStart}
                                      exitEnd={titleExitEnd}
                                      animate={isPinnedMode}
                                      isActive={isActive}
                                      reducedMotion={Boolean(shouldReduceMotion)}
                                    />
                                  </div>
                                  <div className="op-ch2-heading-wrap">
                                    <ChamberLabel
                                      text={`CHAMBER 02 // ${stage.phase}`}
                                      entryProgress={entryProgress}
                                      exitProgress={exitProgress}
                                      entryStart={labelStart}
                                      entryEnd={labelEnd}
                                      exitStart={titleExitStart}
                                      exitEnd={titleExitEnd}
                                      animate={isPinnedMode}
                                    />
                                    <ChamberTitle
                                      title={stage.title}
                                      entryProgress={entryProgress}
                                      exitProgress={exitProgress}
                                      entryStart={titleStart}
                                      entryEnd={titleEnd}
                                      exitStart={titleExitStart}
                                      exitEnd={titleExitEnd}
                                      animate={isPinnedMode}
                                    />
                                  </div>
                                </div>

                                <div className="op-ch2-divider" aria-hidden="true">
                                  <span className="op-ch2-divider-tick" />
                                  <span className="op-ch2-divider-line" />
                                </div>

                                <ManuscriptNarrative
                                  text={stage.philosophy}
                                  entryProgress={entryProgress}
                                  exitProgress={exitProgress}
                                  leadStart={leadStart}
                                  leadEnd={leadEnd}
                                  bodyStart={bodyStart}
                                  bodyEnd={bodyEnd}
                                  exitStart={bodyExitStart}
                                  exitEnd={bodyExitEnd}
                                  animate={isPinnedMode}
                                />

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
                              </div>

                              {/* Right (~60% Desktop): Exact Black-Leather Architecture Folio */}
                              <div>
                                <ChamberAssetFrame
                                  entryProgress={entryProgress}
                                  exitProgress={exitProgress}
                                  entryStart={assetStart}
                                  entryEnd={assetEnd}
                                  exitStart={assetExitStart}
                                  exitEnd={assetExitEnd}
                                  animate={isPinnedMode}
                                >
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
                                </ChamberAssetFrame>
                              </div>
                            </div>

                            {/* Region C: Engraved Archival Instrument Contract Selector & Study Plinth */}
                            <div className="op-ch2-ledger">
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
                            </div>
                          </div>
                        );
                      })()}

                      {/* ── CHAMBER 03: THE LIVING SYSTEM FORGE (LEFT GYROSCOPE / RIGHT NARRATIVE / 5-STOP LEDGER) ── */}
                      {idx === 2 && (() => {
                        const activeGyroPart =
                          GYROSCOPE_PARTS.find((item) => item.id === gyroPartId) || GYROSCOPE_PARTS[4];
                        return (
                          <div className="op-ch3-layout">
                            <div className="op-ch3-main-grid">
                              {/* Left (~56% Desktop): Interactive 3D Mechanical Gyroscope */}
                              <div>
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
                                  <LivingGyroscope
                                    isActive={isActive}
                                    reducedMotion={Boolean(shouldReduceMotion)}
                                    selectedPartId={gyroPartId}
                                    onSelectPart={handleSelectGyroPart}
                                    coreActive={gyroCoreActive}
                                    activatePulseKey={gyroPulseKey}
                                    resetPulseKey={gyroResetKey}
                                    onResetAxes={() => setGyroResetKey((k) => k + 1)}
                                  />
                                </ChamberAssetFrame>
                              </div>

                              {/* Right (~44% Desktop): System-Building Narrative & Core Drive Control */}
                              <div className="op-ch3-narrative">
                                <div className="op-ch3-title-row">
                                  <div className="op-ch3-num-slot">
                                    <ChronicleNumeral
                                      num={stage.num}
                                      progress={entryProgress}
                                      entryStart={numStart}
                                      entryEnd={numEnd}
                                      exitProgress={exitProgress}
                                      exitStart={titleExitStart}
                                      exitEnd={titleExitEnd}
                                      animate={isPinnedMode}
                                      isActive={isActive}
                                      reducedMotion={Boolean(shouldReduceMotion)}
                                    />
                                  </div>
                                  <div className="op-ch3-heading-wrap">
                                    <ChamberLabel
                                      text={`CHAMBER 03 // ${stage.phase}`}
                                      entryProgress={entryProgress}
                                      exitProgress={exitProgress}
                                      entryStart={labelStart}
                                      entryEnd={labelEnd}
                                      exitStart={titleExitStart}
                                      exitEnd={titleExitEnd}
                                      animate={isPinnedMode}
                                    />
                                    <ChamberTitle
                                      title={stage.title}
                                      entryProgress={entryProgress}
                                      exitProgress={exitProgress}
                                      entryStart={titleStart}
                                      entryEnd={titleEnd}
                                      exitStart={titleExitStart}
                                      exitEnd={titleExitEnd}
                                      animate={isPinnedMode}
                                    />
                                  </div>
                                </div>

                                <div className="op-ch3-divider" aria-hidden="true">
                                  <span className="op-ch3-divider-tick" />
                                  <span className="op-ch3-divider-line" />
                                </div>

                                <ManuscriptNarrative
                                  text={stage.philosophy}
                                  entryProgress={entryProgress}
                                  exitProgress={exitProgress}
                                  leadStart={leadStart}
                                  leadEnd={leadEnd}
                                  bodyStart={bodyStart}
                                  bodyEnd={bodyEnd}
                                  exitStart={bodyExitStart}
                                  exitEnd={bodyExitEnd}
                                  animate={isPinnedMode}
                                />

                                <div className="op-ch3-actions">
                                  <button
                                    type="button"
                                    onClick={handleToggleGyroCore}
                                    aria-pressed={gyroCoreActive}
                                    className={`op-ch3-activate-btn ${gyroCoreActive ? 'is-energized' : ''}`}
                                  >
                                    <span className="op-ch3-activate-pip" aria-hidden="true" />
                                    <span>
                                      {gyroCoreActive ? 'CORE ACTIVE // SET IDLE' : 'ACTIVATE THE CORE'}
                                    </span>
                                  </button>

                                  <span className={`op-ch3-state-tag ${gyroCoreActive ? 'is-energized' : ''}`}>
                                    {gyroCoreActive ? 'MOTOR DRIVE ENERGIZED' : 'STANDBY PRECESSION'}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Lower Area: 5 Engineering Categories & FORGE Specification */}
                            <div className="op-ch3-lower">
                              <div className="op-ch3-selector-row" role="group" aria-label="Select system component">
                                {GYROSCOPE_PARTS.map((partItem, pIdx) => {
                                  const isSelected = gyroPartId === partItem.id;
                                  return (
                                    <button
                                      key={partItem.id}
                                      type="button"
                                      aria-pressed={isSelected}
                                      onClick={() => handleSelectGyroPart(partItem.id)}
                                      onKeyDown={(e) => {
                                        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                                          e.preventDefault();
                                          handleSelectGyroPart(
                                            GYROSCOPE_PARTS[(pIdx + 1) % GYROSCOPE_PARTS.length].id
                                          );
                                        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                                          e.preventDefault();
                                          handleSelectGyroPart(
                                            GYROSCOPE_PARTS[(pIdx - 1 + GYROSCOPE_PARTS.length) % GYROSCOPE_PARTS.length].id
                                          );
                                        }
                                      }}
                                      className={`op-ch3-stop-btn ${isSelected ? 'is-selected' : ''}`}
                                    >
                                      <span className="op-ch3-stop-top">
                                        <span className="op-ch3-stop-num">{partItem.num}</span>
                                        <span>{partItem.shortName}</span>
                                      </span>
                                      <span className="op-ch3-stop-code">{partItem.code}</span>
                                    </button>
                                  );
                                })}
                              </div>

                              <div className="op-ch3-plinth-row">
                                <div className="op-ch3-detail-panel" aria-live="polite">
                                  <span className="op-ch3-detail-meta">
                                    {activeGyroPart.name} // {activeGyroPart.code}
                                  </span>
                                  <p className="op-ch3-detail-body">{activeGyroPart.detail}</p>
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
                            </div>
                          </div>
                        );
                      })()}

                      {/* ── CHAMBER 04: THREE-REGION INSPECTION CHAMBER (LEFT / DIAL / RIGHT) ── */}
                      {idx === 3 && (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
                          <div className="lg:col-span-4 flex flex-col items-start">
                            <div className="flex items-end gap-3 mb-2">
                              <ChronicleNumeral
                                num={stage.num}
                                progress={entryProgress}
                                entryStart={numStart}
                                entryEnd={numEnd}
                                animate={isPinnedMode}
                                isActive={isActive}
                                reducedMotion={Boolean(shouldReduceMotion)}
                              />
                              <div className="pb-3">
                                <ChamberLabel
                                  text={`CHAMBER 04 // ${stage.phase}`}
                                  entryProgress={entryProgress}
                                  exitProgress={exitProgress}
                                  entryStart={labelStart}
                                  entryEnd={labelEnd}
                                  animate={isPinnedMode}
                                />
                                <ChamberTitle
                                  title={stage.title}
                                  entryProgress={entryProgress}
                                  exitProgress={exitProgress}
                                  entryStart={titleStart}
                                  entryEnd={titleEnd}
                                  animate={isPinnedMode}
                                />
                              </div>
                            </div>
                            <ManuscriptNarrative
                              text={stage.philosophy}
                              entryProgress={entryProgress}
                              exitProgress={exitProgress}
                              leadStart={leadStart}
                              leadEnd={leadEnd}
                              bodyStart={bodyStart}
                              bodyEnd={bodyEnd}
                              animate={isPinnedMode}
                              compact
                              className="mt-2 mb-4"
                            />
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

                          <div className="lg:col-span-5">
                            <ChamberAssetFrame
                              entryProgress={entryProgress}
                              exitProgress={exitProgress}
                              entryStart={assetStart}
                              entryEnd={assetEnd}
                              animate={isPinnedMode}
                            >
                              <VerificationInstrumentAsset
                                isActive={isActive}
                                reducedMotion={Boolean(shouldReduceMotion)}
                                selectedId={verificationId}
                                onSelect={setVerificationId}
                              />
                            </ChamberAssetFrame>
                          </div>

                          <CheckpointSidePanel
                            activeCheckpoint={activeCheckpoint}
                            progress={entryProgress}
                            entryStart={specStart}
                            entryEnd={specEnd}
                            animate={isPinnedMode}
                          />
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
