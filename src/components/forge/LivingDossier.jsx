import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useMotionValue, useMotionValueEvent } from 'framer-motion';
import './livingDossier.css';

const IMG_W = 819;
const IMG_H = 1024;
const EXACT_DOSSIER_SRC = `${import.meta.env.BASE_URL}dossier/living-dossier-reference.jpg`;
const ALPHA_MASK_SRC = `${import.meta.env.BASE_URL}dossier/dossier-alpha-mask.png`;
const DESK_SHADOW_SRC = `${import.meta.env.BASE_URL}dossier/dossier-desk-shadow.png`;
const SILVER_RIM_SRC = `${import.meta.env.BASE_URL}dossier/dossier-silver-rim.png`;
const METAL_SHEEN_SRC = `${import.meta.env.BASE_URL}dossier/dossier-metal-sheen.png`;

// Exact painted magnifying glass aperture coordinates measured in 819x1024 space
const REST_LOUPE = { x: 362, y: 668 };
const LOUPE_R = 84;
const LOUPE_ZOOM = 1.48;
const LOUPE_BOUNDS = {
  minX: 165,
  maxX: 705,
  minY: 165,
  maxY: 855,
};

const FAULTS = [
  {
    id: 'drift',
    code: 'I',
    tag: 'SYMPTOM 01',
    title: 'SINGLE-MODEL DRIFT',
    evidenceName: 'EVIDENCE NOTE & ARCHITECTURAL PLATE',
    focusX: 560,
    focusY: 268,
    resolution: 'MULTI-MODEL CONSENSUS',
    detail:
      'Single-model inference diverges without cross-model consensus checks, introducing unverified hallucinations.',
  },
  {
    id: 'egress',
    code: 'II',
    tag: 'THREAT 02',
    title: 'EXTERNAL DATA EGRESS',
    evidenceName: 'CITY MAP RED THREAD & CAM 04 TRACE',
    focusX: 438,
    focusY: 512,
    resolution: 'ZERO EGRESS',
    detail:
      'External cloud API routing exposes sensitive developer context outside the local security boundary.',
  },
  {
    id: 'hardware',
    code: 'III',
    tag: 'CONSTRAINT 03',
    title: 'LOCAL HARDWARE LIMIT',
    evidenceName: 'SEALED ENVELOPE & HARDWARE INDEX TAB',
    focusX: 274,
    focusY: 794,
    resolution: 'LOCAL INFERENCE',
    detail:
      'Deliberation runtimes must execute deterministically within local workstation memory and compute limits.',
  },
];

// Exact stationary pin coordinates aligned to red thread nodes on the original map
const MAP_PINS = [
  { id: 'p1', seg: 0, x: 291, y: 562, label: 'NODE 01 // CLIENT BOUNDARY', focusX: 304, focusY: 548 },
  { id: 'p2', seg: 1, x: 388, y: 493, label: 'NODE 02 // IPC SCHEMA ROUTE', focusX: 392, focusY: 492 },
  { id: 'p3', seg: 1, x: 496, y: 442, label: 'ANCHOR PIN // SOCKET BRIDGE', focusX: 496, focusY: 440 },
  { id: 'p4', seg: 2, x: 557, y: 534, label: 'NODE 04 // VIEWPORT RUNTIME', focusX: 544, focusY: 536 },
];

const THREAD_SEGMENTS = [
  'M 291 562 Q 340 536 388 493',
  'M 388 493 Q 446 472 496 442',
  'M 496 442 Q 528 494 557 534',
];

const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

function resolveFaultByPoint(x, y) {
  if (y < 410 && x >= 275) return 'drift';
  if (x <= 415 && y >= 680) return 'hardware';
  if (x >= 720 && y >= 180 && y <= 340) return 'hardware';
  return 'egress';
}

/** Build subtle 14px corner bracket ticks from a 4-point quad so underlying art stays clean. */
function cornerTicksPath(pts, arm = 16) {
  const segs = [];
  for (let i = 0; i < 4; i++) {
    const prev = pts[(i + 3) % 4];
    const curr = pts[i];
    const next = pts[(i + 1) % 4];
    const d1 = Math.hypot(prev[0] - curr[0], prev[1] - curr[1]) || 1;
    const d2 = Math.hypot(next[0] - curr[0], next[1] - curr[1]) || 1;
    const ax = curr[0] + ((prev[0] - curr[0]) / d1) * arm;
    const ay = curr[1] + ((prev[1] - curr[1]) / d1) * arm;
    const bx = curr[0] + ((next[0] - curr[0]) / d2) * arm;
    const by = curr[1] + ((next[1] - curr[1]) / d2) * arm;
    segs.push(`M ${ax.toFixed(1)} ${ay.toFixed(1)} L ${curr[0]} ${curr[1]} L ${bx.toFixed(1)} ${by.toFixed(1)}`);
  }
  return segs.join(' ');
}

const HOTSPOT_QUADS = {
  arch: [[286, 184], [470, 158], [492, 368], [292, 396]],
  note: [[478, 160], [724, 142], [736, 382], [492, 396]],
  cam: [[458, 528], [738, 560], [702, 868], [420, 834]],
  wax: [[164, 678], [416, 736], [398, 892], [154, 884]],
};

/**
 * LivingDossier — Displays the unmodified uploaded black-leather dossier JPG (`819x1024`)
 * masked strictly along its physical outer silhouette (`dossier-alpha-mask.png`) with
 * silhouette-hugging directional desk shadow (`dossier-desk-shadow.png`), three coherent
 * studio light sources (soft upper-left tungsten, curved crimson spine bounce, opposite
 * neutral silver rim), directional metallic hardware sheen, interactive corner hotspots,
 * clickable red-thread pins, and a coordinate-locked 1.48x optical inspection loupe.
 */
export default function LivingDossier({
  isActive = false,
  reducedMotion = false,
  entryProgress = null,
  animateReveal = false,
}) {
  const uid = useId().replace(/:/g, '');
  const alphaMaskId = `dossier-alpha-mask-${uid}`;
  const loupeClipId = `dossier-loupe-clip-${uid}`;
  const tungstenGradId = `dossier-tungsten-grad-${uid}`;
  const crimsonSpineGradId = `dossier-crimson-grad-${uid}`;
  const hingeAoGradId = `dossier-hinge-ao-${uid}`;
  const pointerSheenGradId = `dossier-pointer-sheen-${uid}`;
  const glassSheenId = `dossier-loupe-sheen-${uid}`;
  const metalRimId = `dossier-loupe-rim-${uid}`;

  const [selectedId, setSelectedId] = useState('drift');
  const [hoveredHotspot, setHoveredHotspot] = useState(null);
  const [activePinIdx, setActivePinIdx] = useState(null);
  const [inViewport, setInViewport] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [loupeActive, setLoupeActive] = useState(false);
  const [loupeCoords, setLoupeCoords] = useState(REST_LOUPE);

  const stageRef = useRef(null);
  const svgRef = useRef(null);

  const loupeGroupRef = useRef(null);
  const loupeImgRef = useRef(null);
  const loupeClipRef = useRef(null);
  const loupeShadowRef = useRef(null);
  const pointerSpotRef = useRef(null);
  const deskShadowImgRef = useRef(null);
  const scrollRevealShadowRef = useRef(null);

  const fallbackEntry = useMotionValue(1);
  const activeEntry = entryProgress || fallbackEntry;

  const physRef = useRef({
    x: REST_LOUPE.x,
    y: REST_LOUPE.y,
    targetX: REST_LOUPE.x,
    targetY: REST_LOUPE.y,
    vx: 0,
    vy: 0,
    tilt: 0,
    dragging: false,
    offsetX: 0,
    offsetY: 0,
    zone: 'drift',
    pointerIn: false,
    hoverX: 380,
    hoverY: 360,
    hoverOp: 0,
    targetHoverOp: 0,
    lastUiSync: 0,
  });

  const fault = FAULTS.find((item) => item.id === selectedId) || FAULTS[0];

  useEffect(() => {
    const node = stageRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(
      ([entry]) => setInViewport(entry.isIntersecting),
      { threshold: 0.05 }
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  // Scroll-scrubbed entrance reveals silhouette-masked dossier cleanly without rectangular black boxes
  const updateScrollLighting = useCallback(
    (progressVal) => {
      if (!scrollRevealShadowRef.current || !deskShadowImgRef.current) return;
      if (!animateReveal || reducedMotion) {
        scrollRevealShadowRef.current.style.opacity = '0';
        deskShadowImgRef.current.style.opacity = '0.94';
        return;
      }
      const p = clamp(progressVal, 0, 1);
      const reveal = clamp((p - 0.1) / 0.56, 0, 1);
      scrollRevealShadowRef.current.style.opacity = ((1 - reveal) * 0.54).toFixed(3);
      deskShadowImgRef.current.style.opacity = (0.48 + reveal * 0.46).toFixed(3);
    },
    [animateReveal, reducedMotion]
  );

  useEffect(() => {
    if (animateReveal && entryProgress && !reducedMotion) {
      updateScrollLighting(entryProgress.get());
    } else {
      updateScrollLighting(1);
    }
  }, [animateReveal, entryProgress, reducedMotion, updateScrollLighting]);

  useMotionValueEvent(activeEntry, 'change', (latest) => {
    if (typeof latest === 'number') updateScrollLighting(latest);
  });

  const applyLoupeDom = useCallback((lx, ly, tiltDeg) => {
    if (loupeClipRef.current) {
      loupeClipRef.current.setAttribute('cx', lx.toFixed(2));
      loupeClipRef.current.setAttribute('cy', ly.toFixed(2));
    }
    if (loupeImgRef.current) {
      loupeImgRef.current.setAttribute(
        'transform',
        `translate(${lx.toFixed(2)} ${ly.toFixed(2)}) scale(${LOUPE_ZOOM}) translate(${(-lx).toFixed(2)} ${(-ly).toFixed(2)})`
      );
    }
    if (loupeGroupRef.current) {
      loupeGroupRef.current.setAttribute(
        'transform',
        `translate(${lx.toFixed(2)} ${ly.toFixed(2)}) rotate(${tiltDeg.toFixed(2)})`
      );
    }
    if (loupeShadowRef.current) {
      const sx = lx + 9 + tiltDeg * 1.1;
      const sy = ly + 14 + Math.abs(tiltDeg) * 0.8;
      loupeShadowRef.current.setAttribute('transform', `translate(${sx.toFixed(2)} ${sy.toFixed(2)})`);
    }
  }, []);

  const focusFault = useCallback(
    (id, moveLoupe = true) => {
      setSelectedId(id);
      if (id !== 'egress') setActivePinIdx(null);
      const target = FAULTS.find((f) => f.id === id);
      if (!target) return;
      const st = physRef.current;
      st.zone = id;
      if (moveLoupe && !st.dragging) {
        st.targetX = target.focusX;
        st.targetY = target.focusY;
        setLoupeActive(true);
        if (reducedMotion || !isActive || !inViewport) {
          st.x = target.focusX;
          st.y = target.focusY;
          st.tilt = 0;
          applyLoupeDom(st.x, st.y, 0);
          setLoupeCoords({ x: Math.round(st.x), y: Math.round(st.y) });
        }
      }
    },
    [applyLoupeDom, inViewport, isActive, reducedMotion]
  );

  const handleHotspotClick = useCallback(
    (faultId) => {
      focusFault(faultId, true);
    },
    [focusFault]
  );

  const handlePinSelect = useCallback(
    (pin, idx, e) => {
      e.stopPropagation();
      setSelectedId('egress');
      setActivePinIdx(idx);
      const st = physRef.current;
      st.zone = 'egress';
      st.targetX = pin.focusX;
      st.targetY = pin.focusY;
      setLoupeActive(true);
      if (reducedMotion || !isActive || !inViewport) {
        st.x = pin.focusX;
        st.y = pin.focusY;
        applyLoupeDom(st.x, st.y, 0);
      }
    },
    [applyLoupeDom, inViewport, isActive, reducedMotion]
  );

  const resetLoupeRest = useCallback(() => {
    const st = physRef.current;
    st.targetX = REST_LOUPE.x;
    st.targetY = REST_LOUPE.y;
    setLoupeActive(false);
    setActivePinIdx(null);
    if (reducedMotion || !isActive || !inViewport) {
      st.x = REST_LOUPE.x;
      st.y = REST_LOUPE.y;
      st.tilt = 0;
      applyLoupeDom(st.x, st.y, 0);
      setLoupeCoords(REST_LOUPE);
    }
  }, [applyLoupeDom, inViewport, isActive, reducedMotion]);

  // Unified rAF loop for loupe glide & subtle pointer specular change (runs only when visible & active)
  useEffect(() => {
    if (!isActive || !inViewport || reducedMotion) return undefined;
    let rafId = 0;

    const tick = (now) => {
      if (!document.hidden) {
        const st = physRef.current;
        const dx = st.targetX - st.x;
        const dy = st.targetY - st.y;
        const k = st.dragging ? 0.36 : 0.12;
        st.vx = (st.vx + dx * k) * 0.72;
        st.vy = (st.vy + dy * k) * 0.72;
        st.x = clamp(st.x + st.vx, LOUPE_BOUNDS.minX, LOUPE_BOUNDS.maxX);
        st.y = clamp(st.y + st.vy, LOUPE_BOUNDS.minY, LOUPE_BOUNDS.maxY);

        const targetTilt = clamp(st.vx * 0.3 - st.vy * 0.1, -3.2, 3.2);
        st.tilt += (targetTilt - st.tilt) * 0.22;

        if (
          Math.abs(st.vx) > 0.01 ||
          Math.abs(st.vy) > 0.01 ||
          Math.abs(st.tilt) > 0.01 ||
          Math.abs(dx) > 0.05 ||
          Math.abs(dy) > 0.05
        ) {
          applyLoupeDom(st.x, st.y, st.tilt);
          if (now - st.lastUiSync > 95) {
            st.lastUiSync = now;
            setLoupeCoords({ x: Math.round(st.x), y: Math.round(st.y) });
          }
        }

        // Smooth pointer warm specular fade strictly masked onto dossier silhouette
        st.hoverOp += (st.targetHoverOp - st.hoverOp) * 0.1;
        if (pointerSpotRef.current) {
          pointerSpotRef.current.setAttribute('cx', st.hoverX.toFixed(1));
          pointerSpotRef.current.setAttribute('cy', st.hoverY.toFixed(1));
          pointerSpotRef.current.style.opacity = st.hoverOp.toFixed(3);
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [applyLoupeDom, inViewport, isActive, reducedMotion]);

  const toSvgCoords = (clientX, clientY) => {
    const svg = svgRef.current;
    if (!svg) return { x: REST_LOUPE.x, y: REST_LOUPE.y };
    const ctm = svg.getScreenCTM();
    if (ctm) {
      const pt = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse());
      return { x: pt.x, y: pt.y };
    }
    const rect = svg.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / Math.max(1, rect.width)) * IMG_W,
      y: ((clientY - rect.top) / Math.max(1, rect.height)) * IMG_H,
    };
  };

  const handleStagePointerMove = (e) => {
    if (!reducedMotion) {
      const pt = toSvgCoords(e.clientX, e.clientY);
      const st = physRef.current;
      st.hoverX = pt.x;
      st.hoverY = pt.y;
      st.targetHoverOp = 0.52;
    }
    handlePointerMove(e);
  };

  const handleStagePointerLeave = () => {
    physRef.current.targetHoverOp = 0;
  };

  const handlePointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const pt = toSvgCoords(e.clientX, e.clientY);
    const st = physRef.current;
    st.dragging = true;
    st.offsetX = pt.x - st.x;
    st.offsetY = pt.y - st.y;
    setIsDragging(true);
    setLoupeActive(true);
  };

  const handlePointerMove = (e) => {
    const st = physRef.current;
    if (!st.dragging) return;
    const pt = toSvgCoords(e.clientX, e.clientY);
    const nx = clamp(pt.x - st.offsetX, LOUPE_BOUNDS.minX, LOUPE_BOUNDS.maxX);
    const ny = clamp(pt.y - st.offsetY, LOUPE_BOUNDS.minY, LOUPE_BOUNDS.maxY);
    st.targetX = nx;
    st.targetY = ny;

    if (reducedMotion) {
      st.x = nx;
      st.y = ny;
      applyLoupeDom(nx, ny, 0);
      setLoupeCoords({ x: Math.round(nx), y: Math.round(ny) });
    }

    const nextZone = resolveFaultByPoint(nx, ny);
    if (nextZone !== st.zone) {
      st.zone = nextZone;
      setSelectedId(nextZone);
    }
  };

  const handlePointerUp = (e) => {
    const st = physRef.current;
    if (!st.dragging) return;
    st.dragging = false;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    setIsDragging(false);
    setLoupeCoords({ x: Math.round(st.x), y: Math.round(st.y) });
  };

  const handleLoupeKeyDown = (e) => {
    const step = 28;
    const st = physRef.current;
    let nx = st.targetX;
    let ny = st.targetY;
    if (e.key === 'ArrowRight') nx += step;
    else if (e.key === 'ArrowLeft') nx -= step;
    else if (e.key === 'ArrowDown') ny += step;
    else if (e.key === 'ArrowUp') ny -= step;
    else if (e.key === 'Escape') {
      resetLoupeRest();
      return;
    } else {
      return;
    }

    e.preventDefault();
    nx = clamp(nx, LOUPE_BOUNDS.minX, LOUPE_BOUNDS.maxX);
    ny = clamp(ny, LOUPE_BOUNDS.minY, LOUPE_BOUNDS.maxY);
    st.targetX = nx;
    st.targetY = ny;
    setLoupeActive(true);
    if (reducedMotion) {
      st.x = nx;
      st.y = ny;
      applyLoupeDom(nx, ny, 0);
    }
    setLoupeCoords({ x: Math.round(nx), y: Math.round(ny) });
    const nextZone = resolveFaultByPoint(nx, ny);
    st.zone = nextZone;
    setSelectedId(nextZone);
  };

  const selectControlByKey = (e, idx) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      focusFault(FAULTS[(idx + 1) % FAULTS.length].id);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      focusFault(FAULTS[(idx - 1 + FAULTS.length) % FAULTS.length].id);
    }
  };

  const shouldPauseAmbient = reducedMotion || !inViewport || (animateReveal && !isActive);
  const activePin = activePinIdx !== null ? MAP_PINS[activePinIdx] : null;
  const distFromRest = Math.hypot(loupeCoords.x - REST_LOUPE.x, loupeCoords.y - REST_LOUPE.y);
  const showLoupeZoom = isDragging || loupeActive || distFromRest > 4;

  return (
    <div
      className={`artifact-object artifact-investigation art-dossier-root ${isActive && inViewport ? 'artifact-awake' : ''}`}
      data-fault={selectedId}
    >
      <div ref={stageRef} className={`art-dossier-desk ${shouldPauseAmbient ? 'is-paused' : ''}`}>
        {/* Restrained Background Environment Depth & Soft Split Room Lighting */}
        <div className="art-dossier-ambient" aria-hidden="true">
          <div className="art-dossier-environment-depth" />
          <div className="art-dossier-tungsten-cone" />
          <div className="art-dossier-crimson-spill" />
        </div>

        {/* Sparse Background Dust Passing Slowly Behind/Around Object */}
        <div className="art-dossier-dust" aria-hidden="true">
          <span className="art-dossier-mote art-dossier-mote--1" />
          <span className="art-dossier-mote art-dossier-mote--2" />
          <span className="art-dossier-mote art-dossier-mote--3" />
          <span className="art-dossier-mote art-dossier-mote--4" />
          <span className="art-dossier-mote art-dossier-mote--5" />
        </div>

        <div className="art-dossier-stage-frame">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${IMG_W} ${IMG_H}`}
            className="art-dossier-overlay-svg"
            role="img"
            aria-label="Black leather investigation dossier grounded on a dimly lit inspection surface with silhouette contact shadow, directional tungsten/crimson lighting, silver rim separation, evidence hotspots, and optical zoom loupe"
            onPointerMove={handleStagePointerMove}
            onPointerLeave={handleStagePointerLeave}
          >
            <defs>
              {/* Pixel-Derived Luminance Silhouette Mask — removes black JPG outer corners cleanly without modifying the JPG */}
              <mask
                id={alphaMaskId}
                maskUnits="userSpaceOnUse"
                maskContentUnits="userSpaceOnUse"
                style={{ maskType: 'luminance' }}
                x="0"
                y="0"
                width={IMG_W}
                height={IMG_H}
              >
                <rect x="0" y="0" width={IMG_W} height={IMG_H} fill="black" />
                <image href={ALPHA_MASK_SRC} x="0" y="0" width={IMG_W} height={IMG_H} preserveAspectRatio="none" />
              </mask>

              {/* Light 1 (Primary): Soft Upper-Left Tungsten Reveal */}
              <radialGradient id={tungstenGradId} cx="0.22" cy="0.16" r="0.62">
                <stop offset="0%" stopColor="#f4cfa2" stopOpacity="0.14" />
                <stop offset="48%" stopColor="#d9aa78" stopOpacity="0.05" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0" />
              </radialGradient>

              {/* Light 2 (Secondary): Smooth Crimson Edge Illumination on Rear-Left Spine Only (zero rectangles) */}
              <radialGradient id={crimsonSpineGradId} cx="0.06" cy="0.54" r="0.42">
                <stop offset="0%" stopColor="#d42034" stopOpacity="0.22" />
                <stop offset="45%" stopColor="#9e1422" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0" />
              </radialGradient>

              {/* Ambient Occlusion Soft Falloff Along Leather Hinge Fold */}
              <radialGradient id={hingeAoGradId} cx="0.5" cy="0.5" r="0.5">
                <stop offset="0%" stopColor="#020305" stopOpacity="0.48" />
                <stop offset="65%" stopColor="#040508" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0" />
              </radialGradient>

              {/* Smooth Cursor Specular Accent Masked onto Folio */}
              <radialGradient id={pointerSheenGradId} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#f8e0be" stopOpacity="0.16" />
                <stop offset="52%" stopColor="#dfba8c" stopOpacity="0.04" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0" />
              </radialGradient>

              <clipPath id={loupeClipId}>
                <circle ref={loupeClipRef} cx={REST_LOUPE.x} cy={REST_LOUPE.y} r={LOUPE_R - 2} />
              </clipPath>

              <linearGradient id={metalRimId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#e8dac9" />
                <stop offset="38%" stopColor="#8a7c6e" />
                <stop offset="72%" stopColor="#2b2b31" />
                <stop offset="100%" stopColor="#cfc0ae" />
              </linearGradient>

              <radialGradient id={glassSheenId} cx="34%" cy="28%" r="70%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.22" />
                <stop offset="52%" stopColor="#dbe4f0" stopOpacity="0.05" />
                <stop offset="100%" stopColor="#040508" stopOpacity="0.34" />
              </radialGradient>
            </defs>

            {/* Layer A: Silhouette-Derived Directional Desk Contact + Soft Cast Shadow (Zero Rectangular Shadows) */}
            <image
              ref={deskShadowImgRef}
              href={DESK_SHADOW_SRC}
              x="0"
              y="0"
              width={IMG_W}
              height={IMG_H}
              preserveAspectRatio="none"
              opacity="0.94"
              pointerEvents="none"
            />

            {/* Layer B: Exact Unmodified Dossier Image Masked Strictly to Its Organic Silhouette */}
            <g mask={`url(#${alphaMaskId})`}>
              <image
                href={EXACT_DOSSIER_SRC}
                x="0"
                y="0"
                width={IMG_W}
                height={IMG_H}
                preserveAspectRatio="none"
              />

              {/* Studio Light 1 (Upper-Left Soft Tungsten) & Light 2 (Curved Left Spine Crimson Bounce) */}
              <rect x="0" y="0" width={IMG_W} height={IMG_H} fill={`url(#${tungstenGradId})`} pointerEvents="none" />
              <rect
                className="dossier-crimson-spine-anim"
                x="0"
                y="0"
                width={IMG_W}
                height={IMG_H}
                fill={`url(#${crimsonSpineGradId})`}
                pointerEvents="none"
              />

              {/* Subtle AO Separation Along Folder Hinge Flap Over Underlying Sheets */}
              <ellipse
                cx="306"
                cy="470"
                rx="38"
                ry="340"
                transform="rotate(9 306 470)"
                fill={`url(#${hingeAoGradId})`}
                pointerEvents="none"
              />

              {/* Pointer Specular Follow Light Masked Strictly to Folder Contour */}
              <ellipse
                ref={pointerSpotRef}
                cx="380"
                cy="360"
                rx="190"
                ry="190"
                fill={`url(#${pointerSheenGradId})`}
                opacity="0"
                pointerEvents="none"
              />

              {/* Scroll Entrance Darkness Fade Clipped Strictly to Silhouette (never a dark rectangle!) */}
              <rect
                ref={scrollRevealShadowRef}
                x="0"
                y="0"
                width={IMG_W}
                height={IMG_H}
                fill="#050609"
                opacity="0"
                pointerEvents="none"
              />
            </g>

            {/* Light 3 (Opposite Side): Subtle Neutral Silver Silhouette Separation Rim */}
            <image
              className="dossier-silver-rim-anim"
              href={SILVER_RIM_SRC}
              x="0"
              y="0"
              width={IMG_W}
              height={IMG_H}
              preserveAspectRatio="none"
              opacity="0.78"
              pointerEvents="none"
            />

            {/* Directional Metallic Hardware Specular Ridges Over Clips, Corners, Clasp, Pen & Rim */}
            <image
              className="dossier-metal-sheen-anim"
              href={METAL_SHEEN_SRC}
              x="0"
              y="0"
              width={IMG_W}
              height={IMG_H}
              preserveAspectRatio="none"
              opacity="0.62"
              pointerEvents="none"
            />

            {/* Aligned Interactive Hotspots (Delicate Corner Ticks Only — Zero Flat Red Overlays) */}
            <g>
              <g
                className={`dossier-hotspot-poly ${selectedId === 'drift' ? 'is-active' : ''}`}
                role="button"
                tabIndex={0}
                aria-label="Inspect architectural crimson-window evidence photograph for Single-Model Drift"
                onMouseEnter={() => setHoveredHotspot('arch')}
                onMouseLeave={() => setHoveredHotspot(null)}
                onClick={() => handleHotspotClick('drift')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleHotspotClick('drift');
                  }
                }}
              >
                <polygon points="286,184 470,158 492,368 292,396" fill="transparent" />
                <path
                  className="dossier-hotspot-ticks"
                  d={cornerTicksPath(HOTSPOT_QUADS.arch, 16)}
                  fill="none"
                  stroke="#df2238"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeOpacity={hoveredHotspot === 'arch' || selectedId === 'drift' ? 0.85 : 0}
                />
              </g>

              <g
                className={`dossier-hotspot-poly ${selectedId === 'drift' ? 'is-active' : ''}`}
                role="button"
                tabIndex={0}
                aria-label="Inspect top Evidence Note identifying the problem for Single-Model Drift"
                onMouseEnter={() => setHoveredHotspot('note')}
                onMouseLeave={() => setHoveredHotspot(null)}
                onClick={() => handleHotspotClick('drift')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleHotspotClick('drift');
                  }
                }}
              >
                <polygon points="478,160 724,142 736,382 492,396" fill="transparent" />
                <path
                  className="dossier-hotspot-ticks"
                  d={cornerTicksPath(HOTSPOT_QUADS.note, 16)}
                  fill="none"
                  stroke="#dfae76"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeOpacity={hoveredHotspot === 'note' || selectedId === 'drift' ? 0.72 : 0}
                />
              </g>

              <g
                className={`dossier-hotspot-poly ${selectedId === 'egress' ? 'is-active' : ''}`}
                role="button"
                tabIndex={0}
                aria-label="Inspect CAM 04 surveillance photograph for External Data Egress"
                onMouseEnter={() => setHoveredHotspot('cam')}
                onMouseLeave={() => setHoveredHotspot(null)}
                onClick={() => handleHotspotClick('egress')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleHotspotClick('egress');
                  }
                }}
              >
                <polygon points="458,528 738,560 702,868 420,834" fill="transparent" />
                <path
                  className="dossier-hotspot-ticks"
                  d={cornerTicksPath(HOTSPOT_QUADS.cam, 16)}
                  fill="none"
                  stroke="#df2238"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeOpacity={hoveredHotspot === 'cam' || selectedId === 'egress' ? 0.85 : 0}
                />
              </g>

              {/* Aligned Map Red-Thread Emphasis & Clickable Evidence Pins */}
              {THREAD_SEGMENTS.map((segD, segIdx) => {
                const isLit =
                  selectedId === 'egress' &&
                  (activePinIdx === null || MAP_PINS[activePinIdx]?.seg === segIdx);
                return (
                  <path
                    key={segIdx}
                    d={segD}
                    fill="none"
                    stroke="#d93246"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeOpacity={isLit ? 0.5 : 0}
                    pointerEvents="none"
                  />
                );
              })}

              {MAP_PINS.map((pin, idx) => {
                const isSelectedPin = activePinIdx === idx || (selectedId === 'egress' && activePinIdx === null);
                return (
                  <g
                    key={pin.id}
                    className="dossier-map-pin-hit"
                    role="button"
                    tabIndex={0}
                    aria-label={`Inspect pinned map marker ${pin.label}`}
                    onClick={(e) => handlePinSelect(pin, idx, e)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handlePinSelect(pin, idx, e);
                      }
                    }}
                  >
                    <circle cx={pin.x} cy={pin.y} r="19" fill="transparent" />
                    <circle
                      className="dossier-pin-ring"
                      cx={pin.x}
                      cy={pin.y}
                      r={isSelectedPin ? 14 : 11}
                      fill="none"
                      stroke="#df2238"
                      strokeWidth="1.8"
                      strokeOpacity={isSelectedPin ? 0.88 : 0.25}
                      strokeDasharray={activePinIdx === idx ? undefined : '4 3'}
                    />
                  </g>
                );
              })}

              <g
                className={`dossier-hotspot-poly ${selectedId === 'hardware' ? 'is-active' : ''}`}
                role="button"
                tabIndex={0}
                aria-label="Inspect sealed hardware dossier envelope and crimson wax seal for Local Hardware Limit"
                onMouseEnter={() => setHoveredHotspot('wax')}
                onMouseLeave={() => setHoveredHotspot(null)}
                onClick={() => handleHotspotClick('hardware')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleHotspotClick('hardware');
                  }
                }}
              >
                <polygon points="164,678 416,736 398,892 154,884" fill="transparent" />
                <path
                  className="dossier-hotspot-ticks"
                  d={cornerTicksPath(HOTSPOT_QUADS.wax, 15)}
                  fill="none"
                  stroke="#df2238"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeOpacity={hoveredHotspot === 'wax' || selectedId === 'hardware' ? 0.82 : 0}
                />
              </g>
            </g>

            {/* Draggable Optical Inspection Loupe — Renders real 1.48x magnified crop of the original JPG */}
            <g pointerEvents="none">
              <circle
                ref={loupeShadowRef}
                cx="0"
                cy="0"
                transform={`translate(${REST_LOUPE.x + 9} ${REST_LOUPE.y + 14})`}
                r={LOUPE_R + 6}
                fill="#020305"
                opacity={showLoupeZoom ? 0.56 : 0}
              />

              <g clipPath={`url(#${loupeClipId})`} opacity={showLoupeZoom ? 1 : 0}>
                <rect x="0" y="0" width={IMG_W} height={IMG_H} fill="#0a0b0e" />
                <image
                  ref={loupeImgRef}
                  href={EXACT_DOSSIER_SRC}
                  x="0"
                  y="0"
                  width={IMG_W}
                  height={IMG_H}
                  preserveAspectRatio="none"
                  transform={`translate(${REST_LOUPE.x} ${REST_LOUPE.y}) scale(${LOUPE_ZOOM}) translate(${-REST_LOUPE.x} ${-REST_LOUPE.y})`}
                />
                <line x1="0" y1="268" x2={IMG_W} y2="268" stroke="#df2238" strokeOpacity="0.2" strokeWidth="1" />
              </g>
            </g>

            {/* Interactive Bezel Target Resting Flush Inside Painted Lens Aperture */}
            <g
              ref={loupeGroupRef}
              transform={`translate(${REST_LOUPE.x} ${REST_LOUPE.y})`}
              className={`dossier-loupe-handle ${isDragging ? 'is-dragging' : ''}`}
              role="slider"
              tabIndex={0}
              aria-label="Draggable optical inspection loupe over original dossier. Drag or use arrow keys to inspect fine detail."
              aria-valuetext={`${fault.title}: ${loupeCoords.x}, ${loupeCoords.y}`}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onDoubleClick={resetLoupeRest}
              onKeyDown={handleLoupeKeyDown}
            >
              <circle cx="0" cy="0" r={LOUPE_R + 18} fill="transparent" />
              <circle cx="0" cy="0" r={LOUPE_R - 2} fill={showLoupeZoom ? `url(#${glassSheenId})` : 'transparent'} />
              <circle
                cx="0"
                cy="0"
                r={LOUPE_R}
                fill="none"
                stroke={`url(#${metalRimId})`}
                strokeWidth={showLoupeZoom ? 7 : 3}
                strokeOpacity={showLoupeZoom ? 0.96 : 0.45}
              />
              <circle
                className="dossier-loupe-focus"
                cx="0"
                cy="0"
                r={LOUPE_R + 7}
                fill="none"
                stroke="#df2238"
                strokeWidth="2"
                strokeDasharray="6 4"
                strokeOpacity={showLoupeZoom ? 0.5 : 0}
              />
            </g>
          </svg>
        </div>

        {/* Status & Loupe Reset Bar */}
        <div className="art-dossier-cue-row">
          <div className="art-dossier-cue-stamp">
            EXHIBIT I <span>/ ARCHIVED CASE DOSSIER</span>
          </div>
          <div className="art-dossier-cue-actions">
            {showLoupeZoom && (
              <button
                type="button"
                onClick={resetLoupeRest}
                className="art-dossier-action-chip"
                aria-label="Return optical inspection loupe to painted glass rest position"
              >
                REST ON GLASS
              </button>
            )}
            <div className="art-dossier-cue-hint">
              <span className="art-dossier-cue-dot" aria-hidden="true" />
              <span>
                {isDragging
                  ? `INSPECTING (${loupeCoords.x}, ${loupeCoords.y})`
                  : activePin
                    ? activePin.label
                    : 'DRAG LENS OR SELECT HOTSPOT'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Preserved Chapter 01 Problem Selection Controls */}
      <div className="art-engraved-controls" role="group" aria-label="Select an investigative fault">
        {FAULTS.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onKeyDown={(e) => selectControlByKey(e, idx)}
            aria-pressed={selectedId === item.id}
            onClick={() => focusFault(item.id)}
            className={`art-selector ${selectedId === item.id ? 'is-selected' : ''}`}
          >
            <small>{item.code}</small>
            <span>{item.title}</span>
          </button>
        ))}
      </div>

      {/* Preserved Chapter 01 Technical Explanation Panel */}
      <div className="art-object-inscription" aria-live="polite">
        <span className="art-inscription-code">
          {fault.tag} / {fault.resolution} · {activePin ? activePin.label : fault.evidenceName}
        </span>
        <p>{fault.detail}</p>
      </div>
    </div>
  );
}
