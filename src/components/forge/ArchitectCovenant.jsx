import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import { clampScrollRange } from './scrollRange';
import { COVENANT_STAGES } from './covenantStages';
import './architectCovenant.css';

const FOLIO_SRC = `${import.meta.env.BASE_URL}folio/architecture-folio-reference.png`;
const SILHOUETTE_MASK_SRC = `${import.meta.env.BASE_URL}folio/folio-silhouette-mask.png`;
const DESK_SHADOW_SRC = `${import.meta.env.BASE_URL}folio/folio-desk-shadow.png`;
const CRIMSON_EDGE_SRC = `${import.meta.env.BASE_URL}folio/folio-crimson-edge.png`;
const COOL_RIM_SRC = `${import.meta.env.BASE_URL}folio/folio-cool-rim.png`;
const METAL_SHEEN_SRC = `${import.meta.env.BASE_URL}folio/folio-brass-wax-sheen.png`;

const IMG_W = 1024;
const IMG_H = 512;

/** Builds clean corner-bracket SVG path segments from a 4-point quad so diagrams stay readable. */
function cornerTicksPath(corners, arm = 13) {
  if (!corners || corners.length !== 4) return '';
  let d = '';
  for (let i = 0; i < 4; i++) {
    const prev = corners[(i + 3) % 4];
    const curr = corners[i];
    const next = corners[(i + 1) % 4];

    const v1x = prev[0] - curr[0];
    const v1y = prev[1] - curr[1];
    const l1 = Math.hypot(v1x, v1y) || 1;

    const v2x = next[0] - curr[0];
    const v2y = next[1] - curr[1];
    const l2 = Math.hypot(v2x, v2y) || 1;

    const ax = curr[0] + (v1x / l1) * arm;
    const ay = curr[1] + (v1y / l1) * arm;
    const bx = curr[0] + (v2x / l2) * arm;
    const by = curr[1] + (v2y / l2) * arm;

    d += `M ${ax.toFixed(1)} ${ay.toFixed(1)} L ${curr[0]} ${curr[1]} L ${bx.toFixed(1)} ${by.toFixed(1)} `;
  }
  return d.trim();
}

/**
 * ArchitectCovenant — Chapter 02 Black-Leather Architecture Folio ("THE ARCHITECT'S PRIVATE STUDY").
 *
 * Preserves the exact unmodified `1024x512` PNG while physically grounding it onto the study's
 * black veined marble & walnut desk via pixel-derived silhouette occlusion, subtle desktop reflection,
 * coherent three-point studio illumination, calibrated corner-reticle stage triggers, and an
 * optical cover-magnifier contract inspection plate.
 */
export default function ArchitectCovenant({
  isActive = false,
  reducedMotion = false,
  selectedId = 'bridge',
  onSelectStage,
  inspecting = false,
  onCloseInspect,
  sweepKey = 0,
  entryProgress = null,
  exitProgress = null,
  entryStart = 0.25,
  entryEnd = 0.45,
  exitStart = 0.45,
  exitEnd = 0.65,
  animateReveal = false,
}) {
  const uid = useId().replace(/:/g, '');
  const silMaskId = `covenant-sil-mask-${uid}`;
  const coverClipId = `covenant-cover-clip-${uid}`;
  const pointerGlowId = `covenant-pointer-glow-${uid}`;
  const tungstenKeyId = `covenant-tungsten-key-${uid}`;
  const deskReflectId = `covenant-desk-reflect-${uid}`;
  const deskCrimsonBounceId = `covenant-desk-crimson-${uid}`;
  const contractSweepGradId = `covenant-sweep-grad-${uid}`;
  const waxGlintId = `covenant-wax-glint-${uid}`;
  const brassGlintId = `covenant-brass-glint-${uid}`;

  const [hoveredId, setHoveredId] = useState(null);
  const [inViewport, setInViewport] = useState(true);

  const stageRef = useRef(null);
  const svgRef = useRef(null);
  const pointerSpotRef = useRef(null);
  const claspHoverGlowRef = useRef(null);

  const cursorStateRef = useRef({
    active: false,
    x: 494,
    y: 256,
    targetX: 494,
    targetY: 256,
    opacity: 0,
    targetOpacity: 0,
  });

  const fallbackProgress = useMotionValue(1);
  const safeEntry = entryProgress || fallbackProgress;
  const safeExit = exitProgress || fallbackProgress;
  const shouldScrollAnimate = Boolean(animateReveal && entryProgress && !reducedMotion);

  // Reversible scroll-driven lighting emergence masked strictly to folio silhouette (zero rectangular box)
  const [veilIn, veilOut] = clampScrollRange([entryStart, entryEnd], [0.44, 0]);
  const revealShadowOpacity = useTransform(safeEntry, veilIn, veilOut);

  const [settleYIn, settleYOut] = clampScrollRange([entryStart, entryEnd], [12, 0]);
  const [settleScaleIn, settleScaleOut] = clampScrollRange(
    [entryStart, entryEnd, exitStart, exitEnd],
    [0.975, 1, 1, 0.962]
  );
  const [shadowRiseIn, shadowRiseOut] = clampScrollRange(
    [entryStart, entryEnd, exitStart, exitEnd],
    [0.58, 0.96, 0.96, 0.42]
  );

  const folioSettleY = useTransform(safeEntry, settleYIn, settleYOut);
  const folioScale = useTransform(safeExit, settleScaleIn, settleScaleOut);
  const shadowOpacity = useTransform(safeExit, shadowRiseIn, shadowRiseOut);

  const [scrollSweepInX, scrollSweepOutX] = clampScrollRange([entryStart, entryEnd], [-200, 560]);
  const midSweep = (entryStart + entryEnd) * 0.5;
  const [scrollSweepOpIn, scrollSweepOpOut] = clampScrollRange(
    [entryStart, midSweep, entryEnd],
    [0, 0.44, 0]
  );
  const scrollSweepX = useTransform(safeEntry, scrollSweepInX, scrollSweepOutX);
  const scrollSweepOpacity = useTransform(safeEntry, scrollSweepOpIn, scrollSweepOpOut);

  const [dimIn, dimOut] = clampScrollRange([entryStart, entryEnd, exitStart, exitEnd], [0.48, 1, 1, 0.36]);
  const chamberLightOpacity = useTransform(safeExit, dimIn, dimOut);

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

  // Close optical cover magnifier cleanly on Escape without scrolling side effects
  useEffect(() => {
    if (!inspecting || !onCloseInspect) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onCloseInspect();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inspecting, onCloseInspect]);

  // Lightweight rAF damped pointer gold-foil & clasp specular catch (zero React state per move)
  useEffect(() => {
    if (!isActive || !inViewport || reducedMotion) return undefined;
    let rafId = 0;

    const step = () => {
      const st = cursorStateRef.current;
      st.x += (st.targetX - st.x) * 0.14;
      st.y += (st.targetY - st.y) * 0.14;
      st.opacity += (st.targetOpacity - st.opacity) * 0.11;

      if (pointerSpotRef.current) {
        pointerSpotRef.current.setAttribute('cx', st.x.toFixed(1));
        pointerSpotRef.current.setAttribute('cy', st.y.toFixed(1));
        pointerSpotRef.current.style.opacity = st.opacity.toFixed(3);
      }

      if (claspHoverGlowRef.current) {
        const distToClasp = Math.hypot(st.x - 771, st.y - 224);
        const claspBoost = Math.max(0, 1 - distToClasp / 260) * 0.55 * st.opacity;
        claspHoverGlowRef.current.style.opacity = claspBoost.toFixed(3);
      }

      if (st.active || st.opacity > 0.01) {
        rafId = requestAnimationFrame(step);
      } else {
        rafId = 0;
      }
    };

    const kick = () => {
      if (!rafId) rafId = requestAnimationFrame(step);
    };

    const el = svgRef.current;
    if (el) el.addEventListener('pointerenter', kick, { passive: true });
    if (cursorStateRef.current.active) kick();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (el) el.removeEventListener('pointerenter', kick);
    };
  }, [inViewport, isActive, reducedMotion]);

  const toSvgCoords = (clientX, clientY) => {
    const svg = svgRef.current;
    if (!svg) return { x: 494, y: 256 };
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

  const handlePointerMove = useCallback(
    (e) => {
      if (reducedMotion) return;
      const pt = toSvgCoords(e.clientX, e.clientY);
      const st = cursorStateRef.current;
      st.active = true;
      st.targetX = pt.x;
      st.targetY = pt.y;
      st.targetOpacity = 0.72;
    },
    [reducedMotion]
  );

  const handlePointerLeave = useCallback(() => {
    const st = cursorStateRef.current;
    st.active = false;
    st.targetOpacity = 0;
    setHoveredId(null);
  }, []);

  const activeStage = COVENANT_STAGES.find((s) => s.id === selectedId) || COVENANT_STAGES[1];
  const hoveredStage = COVENANT_STAGES.find((s) => s.id === hoveredId) || null;
  const shouldPauseAmbient = reducedMotion || !inViewport || !isActive;

  return (
    <div className="art-covenant-root" data-stage={selectedId}>
      <div
        ref={stageRef}
        className={`art-covenant-desk ${shouldPauseAmbient ? 'is-paused' : ''} ${inspecting ? 'is-inspecting' : ''}`}
      >
        {/* Local Marble Tabletop Pool Synchronized With Chamber Study Lighting */}
        <motion.div
          className="art-covenant-local-light"
          style={shouldScrollAnimate ? { opacity: chamberLightOpacity } : undefined}
          aria-hidden="true"
        >
          <div className="art-covenant-desk-surface-pool" />
          <div className="art-covenant-desk-spine-bounce" />
        </motion.div>

        <motion.div
          className="art-covenant-frame"
          style={shouldScrollAnimate ? { y: folioSettleY, scale: folioScale } : undefined}
        >
          <svg
            ref={svgRef}
            viewBox={`0 0 ${IMG_W} ${IMG_H}`}
            className="art-covenant-svg"
            role="img"
            aria-label="Black leather Architecture Folio resting on dark marble desk, gold-embossed with Chapter 02 Design The Architecture, AI Reasoning, IPC Socket Bridge, Unreal Runtime, antique brass clasp medallion, and crimson wax seal"
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
          >
            <defs>
              {/* Pixel-derived silhouette luminance mask removes dark PNG fringe without altering source art */}
              <mask
                id={silMaskId}
                maskUnits="userSpaceOnUse"
                maskContentUnits="userSpaceOnUse"
                x="0"
                y="0"
                width={IMG_W}
                height={IMG_H}
                style={{ maskType: 'luminance' }}
              >
                <rect x="0" y="0" width={IMG_W} height={IMG_H} fill="#000000" />
                <image
                  href={SILHOUETTE_MASK_SRC}
                  x="0"
                  y="0"
                  width={IMG_W}
                  height={IMG_H}
                  preserveAspectRatio="none"
                />
              </mask>

              {/* Soft cover clip polygon matching angled stitched leather cover plane */}
              <clipPath id={coverClipId}>
                <polygon points="354,14 824,52 742,442 184,404" />
              </clipPath>

              {/* Subtle warm marble reflected bounce beneath lower folio resting edge */}
              <radialGradient id={deskReflectId} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#825a34" stopOpacity="0.16" />
                <stop offset="58%" stopColor="#4c3222" stopOpacity="0.06" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0" />
              </radialGradient>

              <radialGradient id={deskCrimsonBounceId} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#8d1727" stopOpacity="0.24" />
                <stop offset="55%" stopColor="#4c0c16" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0" />
              </radialGradient>

              {/* Upper-left warm tungsten key glaze matching baked-in book key direction */}
              <radialGradient id={tungstenKeyId} cx="35%" cy="28%" r="68%">
                <stop offset="0%" stopColor="#ffebca" stopOpacity="0.1" />
                <stop offset="48%" stopColor="#d19b5c" stopOpacity="0.03" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0" />
              </radialGradient>

              <radialGradient id={pointerGlowId} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#f5ddb5" stopOpacity="0.21" />
                <stop offset="46%" stopColor="#d2a163" stopOpacity="0.07" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0" />
              </radialGradient>

              <linearGradient id={contractSweepGradId} x1="0%" y1="0%" x2="100%" y2="16%">
                <stop offset="0%" stopColor="#f2d39c" stopOpacity="0" />
                <stop offset="44%" stopColor="#f2d39c" stopOpacity="0.22" />
                <stop offset="56%" stopColor="#fff4dc" stopOpacity="0.32" />
                <stop offset="74%" stopColor="#b8253a" stopOpacity="0.1" />
                <stop offset="100%" stopColor="#f2d39c" stopOpacity="0" />
              </linearGradient>

              <radialGradient id={waxGlintId} cx="38%" cy="32%" r="60%">
                <stop offset="0%" stopColor="#ff6679" stopOpacity="0.28" />
                <stop offset="62%" stopColor="#a61628" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0" />
              </radialGradient>

              <radialGradient id={brassGlintId} cx="36%" cy="32%" r="62%">
                <stop offset="0%" stopColor="#fff0cc" stopOpacity="0.38" />
                <stop offset="58%" stopColor="#cf9f5d" stopOpacity="0.11" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Layer 1: Subtle Polished Black Marble & Crimson Bounce on the Tabletop Below Contact Edge */}
            <g pointerEvents="none">
              <ellipse
                cx="498"
                cy="484"
                rx="328"
                ry="26"
                transform="rotate(4.2 498 484)"
                fill={`url(#${deskReflectId})`}
              />
              <ellipse
                cx="206"
                cy="452"
                rx="96"
                ry="24"
                transform="rotate(-8 206 452)"
                fill={`url(#${deskCrimsonBounceId})`}
              />
            </g>

            {/* Layer 2: Silhouette-Derived Directional Contact Occlusion & Cast Shadow on Desk Plane */}
            <motion.image
              href={DESK_SHADOW_SRC}
              x="0"
              y="0"
              width={IMG_W}
              height={IMG_H}
              preserveAspectRatio="none"
              style={shouldScrollAnimate ? { opacity: shadowOpacity } : undefined}
              pointerEvents="none"
            />

            {/* Layer 3: Exact Unmodified Black-Leather Architecture Folio (Zero Corner Clipping, Silhouette Masked) */}
            <g mask={`url(#${silMaskId})`}>
              <image
                href={FOLIO_SRC}
                x="0"
                y="0"
                width={IMG_W}
                height={IMG_H}
                preserveAspectRatio="none"
              />

              {/* Coherent Warm Tungsten Key Warmth + Crimson Spine + Neutral Right Skylight Rim */}
              <rect
                x="0"
                y="0"
                width={IMG_W}
                height={IMG_H}
                fill={`url(#${tungstenKeyId})`}
                pointerEvents="none"
              />
              <image
                href={CRIMSON_EDGE_SRC}
                x="0"
                y="0"
                width={IMG_W}
                height={IMG_H}
                className="covenant-spine-crimson"
                preserveAspectRatio="none"
                pointerEvents="none"
              />
              <image
                href={COOL_RIM_SRC}
                x="0"
                y="0"
                width={IMG_W}
                height={IMG_H}
                preserveAspectRatio="none"
                pointerEvents="none"
              />
              <image
                href={METAL_SHEEN_SRC}
                x="0"
                y="0"
                width={IMG_W}
                height={IMG_H}
                className="covenant-metal-glaze"
                preserveAspectRatio="none"
                pointerEvents="none"
              />

              {/* Subtle Interactive Brass Clasp Medallion & Crimson Wax Seal Specular Catch */}
              <g pointerEvents="none">
                <circle className="covenant-brass-pulse" cx="771" cy="224" r="30" fill={`url(#${brassGlintId})`} />
                <circle
                  ref={claspHoverGlowRef}
                  cx="771"
                  cy="224"
                  r="34"
                  fill={`url(#${brassGlintId})`}
                  opacity="0"
                />
                <circle className="covenant-wax-pulse" cx="683" cy="398" r="44" fill={`url(#${waxGlintId})`} />

                <g clipPath={`url(#${coverClipId})`}>
                  <ellipse
                    ref={pointerSpotRef}
                    cx="494"
                    cy="256"
                    rx="198"
                    ry="132"
                    fill={`url(#${pointerGlowId})`}
                    opacity="0"
                  />

                  {shouldScrollAnimate && (
                    <motion.rect
                      x="0"
                      y="0"
                      width="220"
                      height={IMG_H}
                      fill={`url(#${contractSweepGradId})`}
                      style={{ x: scrollSweepX, opacity: scrollSweepOpacity }}
                    />
                  )}

                  {inspecting && !reducedMotion && (
                    <rect
                      key={sweepKey}
                      className="covenant-inspect-sweep"
                      x="140"
                      y="0"
                      width="210"
                      height={IMG_H}
                      fill={`url(#${contractSweepGradId})`}
                    />
                  )}
                </g>
              </g>

              {/* Silhouette-Locked Darkness Reveal on Initial Chamber 02 Scroll Entry (Never a Box Veil) */}
              {shouldScrollAnimate && (
                <motion.rect
                  x="0"
                  y="0"
                  width={IMG_W}
                  height={IMG_H}
                  fill="#040508"
                  style={{ opacity: revealShadowOpacity }}
                  pointerEvents="none"
                />
              )}
            </g>

            {/* Calibrated Gold/Crimson Archival Arrow Traces + Corner Reticle Hotspots */}
            <g>
              <line
                x1="418"
                y1="284"
                x2="439"
                y2="286"
                stroke="#d2a569"
                strokeWidth="1.4"
                strokeOpacity={inspecting || selectedId === 'reasoning' || selectedId === 'bridge' ? 0.65 : 0.16}
                className="covenant-arrow-trace"
                pointerEvents="none"
              />
              <line
                x1="559"
                y1="297"
                x2="581"
                y2="299"
                stroke="#d2a569"
                strokeWidth="1.4"
                strokeOpacity={inspecting || selectedId === 'bridge' || selectedId === 'runtime' ? 0.65 : 0.16}
                className="covenant-arrow-trace"
                pointerEvents="none"
              />

              {COVENANT_STAGES.map((stageItem) => {
                const isSelected = selectedId === stageItem.id;
                const isHovered = hoveredId === stageItem.id;
                const bracketPath = cornerTicksPath(stageItem.corners, 14);
                return (
                  <g
                    key={stageItem.id}
                    className={`covenant-hotspot ${isSelected ? 'is-selected' : ''}`}
                    role="button"
                    tabIndex={0}
                    aria-label={`Inspect Stage ${stageItem.index}: ${stageItem.name} (${stageItem.role})`}
                    aria-pressed={isSelected}
                    onMouseEnter={() => setHoveredId(stageItem.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onFocus={() => setHoveredId(stageItem.id)}
                    onBlur={() => setHoveredId(null)}
                    onClick={() => onSelectStage?.(stageItem.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectStage?.(stageItem.id);
                      }
                    }}
                  >
                    <polygon
                      points={stageItem.points}
                      fill={isSelected ? '#df2238' : '#e6c58f'}
                      fillOpacity={isSelected ? (inspecting ? 0.11 : 0.065) : isHovered ? 0.055 : 0}
                      className="covenant-hotspot-fill"
                    />
                    <path
                      d={bracketPath}
                      fill="none"
                      stroke={isSelected ? '#df2238' : '#dfc18b'}
                      strokeWidth={isSelected ? 2.1 : 1.5}
                      strokeLinecap="square"
                      strokeOpacity={isSelected ? 0.94 : isHovered ? 0.82 : 0.22}
                      className="covenant-hotspot-brackets"
                    />
                  </g>
                );
              })}
            </g>
          </svg>

          {/* Subtle Archival Identification Pill on Cover Diagram Hover/Focus */}
          {hoveredStage && !inspecting && (
            <div className="art-covenant-hover-pill" aria-hidden="true">
              {hoveredStage.index} · {hoveredStage.name} — {hoveredStage.role}
            </div>
          )}

          {/* Genuine Optical Cover Magnifier Loupe When INSPECT THE CONTRACT Is Active */}
          {inspecting && (
            <aside
              className="art-covenant-optical-plate"
              aria-label={`Optical contract close-up of ${activeStage.name}`}
            >
              <div className="art-covenant-optical-header">
                <span className="art-covenant-optical-tag">
                  OPTICAL PLATE {activeStage.index} // {activeStage.boundaryTag}
                </span>
                <button
                  type="button"
                  onClick={() => onCloseInspect?.()}
                  className="art-covenant-optical-close"
                  aria-label="Close optical contract inspection"
                >
                  ESC ×
                </button>
              </div>

              <div className="art-covenant-optical-view">
                <svg
                  viewBox={activeStage.focusViewBox}
                  className="art-covenant-optical-svg"
                  aria-hidden="true"
                >
                  <image
                    href={FOLIO_SRC}
                    x="0"
                    y="0"
                    width={IMG_W}
                    height={IMG_H}
                    preserveAspectRatio="none"
                  />
                </svg>
                <span className="art-covenant-optical-crosshair" aria-hidden="true" />
              </div>

              <div className="art-covenant-optical-footer">
                <div className="art-covenant-optical-stops" role="group" aria-label="Switch magnified contract stage">
                  {COVENANT_STAGES.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => onSelectStage?.(st.id)}
                      aria-pressed={st.id === activeStage.id}
                      className={`art-covenant-optical-stop ${st.id === activeStage.id ? 'is-active' : ''}`}
                    >
                      {st.index} · {st.name}
                    </button>
                  ))}
                </div>
              </div>
            </aside>
          )}
        </motion.div>
      </div>
    </div>
  );
}
