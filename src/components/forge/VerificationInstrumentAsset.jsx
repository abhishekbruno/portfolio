import React, {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { useMotionValueEvent } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import './molecularInstrument/molecularInstrument.css';

const MolecularInstrumentCanvas = lazy(() => import('./molecularInstrument/MolecularInstrumentCanvas'));

const FALLBACK_WEBP_SRC = `${import.meta.env.BASE_URL}molecular-instrument/molecular_instrument_fallback.webp`;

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

class InstrumentErrorBoundary extends React.Component {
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

const CHECKPOINT_PRESETS = {
  gate1: { poseMode: 'ref', alignmentMix: 0, separationScale: 1.0 },
  gate2: { poseMode: 'dual', alignmentMix: 0, separationScale: 1.35 },
  gate3: { poseMode: 'dual', alignmentMix: 0, separationScale: 1.0 },
  loop: { poseMode: 'dual', alignmentMix: 1, separationScale: 0.9 },
};

/**
 * VerificationInstrumentAsset — Chamber 04 physical 3D Molecular Alignment Instrument
 * reconstructed from Unreal Engine 5.8 + GPU-instanced Kabsch rigid-body alignment.
 */
export default function VerificationInstrumentAsset({
  isActive = false,
  reducedMotion = false,
  selectedId = 'gate3',
  entryProgress = null,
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

  const [manualOverride, setManualOverride] = useState(false);
  const [poseMode, setPoseMode] = useState('dual');
  const [alignmentMix, setAlignmentMix] = useState(0);
  const [separationScale, setSeparationScale] = useState(1.0);
  const [cameraFocus, setCameraFocus] = useState('exhibit');
  const [calibratePulse, setCalibratePulse] = useState(0);
  const [resetKey, setResetKey] = useState(0);
  const [scrollProgVal, setScrollProgVal] = useState(1);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const evalTier = () => {
      const mobile = window.innerWidth < 768;
      const lowCores = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4;
      setIsLowTier(mobile || lowCores);
    };
    evalTier();
    window.addEventListener('resize', evalTier, { passive: true });
    return () => window.removeEventListener('resize', evalTier);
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
      { rootMargin: '140px 0px', threshold: 0.02 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Track reversible Framer Motion entryProgress when available
  useMotionValueEvent(entryProgress, 'change', (latest) => {
    if (typeof latest === 'number') {
      setScrollProgVal(latest);
    }
  });

  // Sync checkpoint button transitions (GATE 01..ITERATION) onto 3D mechanical alignment
  const prevSelectedRef = useRef(selectedId);
  useEffect(() => {
    if (selectedId === prevSelectedRef.current) return;
    prevSelectedRef.current = selectedId;
    const preset = CHECKPOINT_PRESETS[selectedId] || CHECKPOINT_PRESETS.gate3;
    setManualOverride(true);
    setPoseMode(preset.poseMode);
    setAlignmentMix(preset.alignmentMix);
    setSeparationScale(preset.separationScale);
    setCalibratePulse((n) => n + 1);
  }, [selectedId]);

  const handleModelReady = useCallback(() => {
    setModelReady(true);
  }, []);

  const handleWebGLFailure = useCallback(() => {
    setWebglFailed(true);
  }, []);

  const handlePointerMove = useCallback((e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerRef.current.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    pointerRef.current.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    pointerRef.current.active = true;
  }, []);

  const handlePointerLeave = useCallback(() => {
    pointerRef.current.active = false;
    setHoveredPart(null);
  }, []);

  const handleReset = () => {
    const preset = CHECKPOINT_PRESETS[selectedId] || CHECKPOINT_PRESETS.gate3;
    setManualOverride(false);
    setPoseMode(preset.poseMode);
    setAlignmentMix(preset.alignmentMix);
    setSeparationScale(preset.separationScale);
    setCameraFocus('exhibit');
    setResetKey((n) => n + 1);
  };

  const canMountWebGL = mounted && HAS_WEBGL && !webglFailed && !reducedMotion && hasEntered;
  const shouldRunLoop = canMountWebGL && inViewport && (isActive || isDragging);
  const useScrollTimeline = Boolean(entryProgress) && !manualOverride && !isDragging && selectedId === 'gate3';

  const fallbackView = (
    <img
      src={FALLBACK_WEBP_SRC}
      alt="1IEP Dual-Pose Molecular Alignment Instrument crafted in honed black marble, antique brass, blackened steel, and oxblood metal"
      width={1200}
      height={900}
      decoding="async"
      draggable={false}
      className="inst-fallback-img"
    />
  );

  return (
    <div
      ref={containerRef}
      className={`artifact-object artifact-verification molecular-instrument-shell ${isActive ? 'artifact-awake' : ''}`}
      role="region"
      aria-label="1IEP // 3D Dual-Pose RMSD Alignment Instrument"
    >
      <div
        className={`molecular-instrument-stage ${isDragging ? 'is-dragging' : ''}`}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        {!modelReady && fallbackView}

        {canMountWebGL && (
          <InstrumentErrorBoundary fallback={fallbackView} onError={handleWebGLFailure}>
            <Suspense fallback={fallbackView}>
              <MolecularInstrumentCanvas
                isLowTier={isLowTier}
                poseMode={poseMode}
                alignmentMix={alignmentMix}
                separationScale={separationScale}
                cameraFocus={cameraFocus}
                calibratePulse={calibratePulse}
                resetKey={resetKey}
                scrollProgress={scrollProgVal}
                useScrollTimeline={useScrollTimeline}
                shouldRunLoop={shouldRunLoop}
                reducedMotion={reducedMotion}
                pointerRef={pointerRef}
                onHoverChange={setHoveredPart}
                onDragChange={setIsDragging}
                onModelReady={handleModelReady}
                onWebGLFailure={handleWebGLFailure}
              />
            </Suspense>
          </InstrumentErrorBoundary>
        )}

        {hoveredPart && <div className="inst-hover-pill">{hoveredPart}</div>}
      </div>

      {/* Interactive Mechanical & Molecular Inspection Bar */}
      <div className="inst-controls-bar" role="toolbar" aria-label="Molecular instrument controls">
        <div className="inst-controls-group">
          {[
            ['dual', 'DUAL'],
            ['ref', 'REF GOLD'],
            ['pred', 'PRED RED'],
          ].map(([mode, label]) => (
            <button
              key={mode}
              type="button"
              onClick={() => {
                setManualOverride(true);
                setPoseMode(mode);
              }}
              aria-pressed={poseMode === mode}
              className={`inst-ctrl-btn ${poseMode === mode ? 'is-active' : ''}`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="inst-controls-group">
          <button
            type="button"
            onClick={() => {
              setManualOverride(true);
              setPoseMode('dual');
              setAlignmentMix((v) => (v > 0.5 ? 0 : 1));
              setCalibratePulse((n) => n + 1);
            }}
            aria-pressed={alignmentMix > 0.5}
            className={`inst-ctrl-btn ${alignmentMix > 0.5 ? 'is-active' : ''}`}
          >
            {alignmentMix > 0.5 ? 'SEPARATE' : 'ALIGN KABSCH'}
          </button>

          {[
            ['exhibit', 'EXHIBIT'],
            ['molecule', 'BONDS'],
            ['dial', '0°–360° DIAL'],
          ].map(([focus, label]) => (
            <button
              key={focus}
              type="button"
              onClick={() => setCameraFocus(focus)}
              aria-pressed={cameraFocus === focus}
              className={`inst-ctrl-btn ${cameraFocus === focus ? 'is-active' : ''}`}
            >
              {label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => {
              setManualOverride(true);
              setCalibratePulse((n) => n + 1);
            }}
            className="inst-ctrl-btn"
          >
            CALIBRATE
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inst-ctrl-btn"
            aria-label="Reset instrument view"
            title="Reset instrument pose and view"
          >
            <RotateCcw className="w-3 h-3" />
          </button>
        </div>
      </div>

      <div className="inst-provenance-note">
        <span>1IEP // 3D DUAL-POSE RMSD ALIGNMENT</span>
        <span>ILLUSTRATIVE GEOMETRY · KABSCH RIGID-BODY DEMO</span>
      </div>
    </div>
  );
}
