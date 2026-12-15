import React, { useCallback, useEffect, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ToolEmblemIcon } from './ArsenalIcons';
import EvidenceThread from './EvidenceThread';
import { ARSENAL_TOOLS, ELITE_FIVE_IDS } from './arsenalTools';
import { ARSENAL_RELATIONSHIPS } from './arsenalRelationships';

const EXHIBIT_SPECS = {
  python: {
    frameType: 'forged-medallion',
    lampZone: 'left',
    label: 'PYTHON',
    sub: 'PROGRAMMING & AUTOMATION',
    gridClass: 'col-span-12 md:col-span-6 lg:col-span-4 ae-exhibit-cell--upper',
    pinSockets: [
      { id: 'python-r', pos: 'ae-pin-socket--right' },
      { id: 'python-br', pos: 'ae-pin-socket--bottom-right' },
    ],
  },
  github: {
    frameType: 'archive-crest',
    lampZone: 'center',
    label: 'GITHUB',
    sub: 'SOURCE CONTROL & REPOSITORIES',
    gridClass: 'col-span-12 md:col-span-6 lg:col-span-4 ae-exhibit-cell--upper',
    pinSockets: [
      { id: 'github-l', pos: 'ae-pin-socket--left' },
      { id: 'github-r', pos: 'ae-pin-socket--right' },
      { id: 'github-bl', pos: 'ae-pin-socket--bottom-left' },
      { id: 'github-br', pos: 'ae-pin-socket--bottom-right' },
    ],
  },
  unreal: {
    frameType: 'engine-seal',
    lampZone: 'right',
    label: 'UNREAL ENGINE',
    sub: 'REAL-TIME 3D SYSTEMS',
    gridClass: 'col-span-12 lg:col-span-4 ae-exhibit-cell--upper ae-exhibit-cell--unreal-tablet',
    pinSockets: [{ id: 'unreal-l', pos: 'ae-pin-socket--left' }],
  },
  fastapi: {
    frameType: 'backend-instrument',
    lampZone: 'left',
    label: 'FASTAPI',
    sub: 'BACKEND APIs & SERVICES',
    gridClass: 'col-span-12 md:col-span-6 lg:col-span-4 lg:col-start-3 ae-exhibit-cell--lower',
    pinSockets: [
      { id: 'fastapi-tl', pos: 'ae-pin-socket--top-left' },
      { id: 'fastapi-tr', pos: 'ae-pin-socket--top-right' },
      { id: 'fastapi-r', pos: 'ae-pin-socket--right' },
    ],
  },
  docker: {
    frameType: 'container-seal',
    lampZone: 'right',
    label: 'DOCKER',
    sub: 'CONTAINERS & DEPLOYMENT',
    gridClass: 'col-span-12 md:col-span-6 lg:col-span-4 lg:col-start-7 ae-exhibit-cell--lower',
    pinSockets: [
      { id: 'docker-tl', pos: 'ae-pin-socket--top-left' },
      { id: 'docker-l', pos: 'ae-pin-socket--left' },
    ],
  },
};

function PinHardwareSocket({ id, posClass, active }) {
  return (
    <span
      className={`ae-pin-socket ${posClass} ${active ? 'is-lit' : ''}`}
      data-pin-id={id}
      aria-hidden="true"
    >
      <span className="ae-pin-washer" />
      <span className="ae-pin-core" />
    </span>
  );
}

function LivingInstrumentMount({
  tool,
  spec,
  selected = false,
  connected = false,
  onSelect,
  onHover,
}) {
  return (
    <div className="ae-exhibit-wrapper">
      {/* Perimeter Mechanical Brass Pin Anchors Seated Outside Frame & Emblem */}
      {spec.pinSockets.map((pin) => (
        <PinHardwareSocket
          key={pin.id}
          id={pin.id}
          posClass={pin.pos}
          active={selected || connected}
        />
      ))}

      <button
        type="button"
        onClick={() => onSelect?.(tool, 'tool')}
        onMouseEnter={() => onHover?.(tool.id)}
        onMouseLeave={() => onHover?.(null)}
        onFocus={() => onHover?.(tool.id)}
        onBlur={() => onHover?.(null)}
        aria-pressed={selected}
        aria-label={`Inspect ${spec.label} — ${spec.sub}`}
        className={[
          'ae-v3-mount',
          `ae-v3-mount--${spec.frameType}`,
          selected ? 'is-selected' : '',
          connected ? 'is-connected' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {/* Local Contact & Environmental Shadow Behind Frame */}
        <span className="ae-v3-contact-shadow" aria-hidden="true" />

        {/* Focused Directional Spotlight Bounce When Hovered/Selected */}
        <span className="ae-v3-local-light" aria-hidden="true" />

        {/* LAYER 1–3: Thick 2.5D Mechanical Housing (Stationary Anchored Frame) */}
        <span className={`ae-frame-stage ae-frame-stage--${spec.frameType}`}>
          {/* Wall Rear Support Bracket / Escutcheon */}
          <span className="ae-rear-bracket" aria-hidden="true" />

          {/* Extruded Metal Rim & Thickness Bevel Skirt */}
          <span className="ae-steel-skirt" aria-hidden="true" />
          <span className="ae-steel-face" aria-hidden="true" />

          {/* Deep Recessed Pocket Behind Emblem */}
          <span className="ae-dark-pocket" aria-hidden="true">
            <span className="ae-pocket-lathe" />
          </span>

          {/* Tailored Hardware Details Per Tool */}
          {spec.frameType === 'forged-medallion' && (
            <>
              <span className="ae-medallion-tick-collar" aria-hidden="true" />
              <span className="ae-medallion-enamel-ring" aria-hidden="true" />
              <span className="ae-lug ae-lug--nw" aria-hidden="true" />
              <span className="ae-lug ae-lug--ne" aria-hidden="true" />
              <span className="ae-lug ae-lug--sw" aria-hidden="true" />
              <span className="ae-lug ae-lug--se" aria-hidden="true" />
            </>
          )}

          {spec.frameType === 'archive-crest' && (
            <>
              <span className="ae-octagon-silver-fillet" aria-hidden="true" />
              <span className="ae-corner-pin ae-corner-pin--tl" aria-hidden="true" />
              <span className="ae-corner-pin ae-corner-pin--tr" aria-hidden="true" />
              <span className="ae-corner-pin ae-corner-pin--bl" aria-hidden="true" />
              <span className="ae-corner-pin ae-corner-pin--br" aria-hidden="true" />
            </>
          )}

          {spec.frameType === 'engine-seal' && (
            <>
              <span className="ae-seal-saddle-arm ae-seal-saddle-arm--left" aria-hidden="true" />
              <span className="ae-seal-saddle-arm ae-seal-saddle-arm--right" aria-hidden="true" />
              <span className="ae-seal-silver-bevel" aria-hidden="true" />
              <span className="ae-hex-nut ae-hex-nut--l" aria-hidden="true" />
              <span className="ae-hex-nut ae-hex-nut--r" aria-hidden="true" />
            </>
          )}

          {spec.frameType === 'backend-instrument' && (
            <>
              <span className="ae-vertical-tee ae-vertical-tee--top" aria-hidden="true" />
              <span className="ae-vertical-tee ae-vertical-tee--bot" aria-hidden="true" />
              <span className="ae-vertical-silver-trim" aria-hidden="true" />
            </>
          )}

          {spec.frameType === 'container-seal' && (
            <>
              <span className="ae-brass-corner-cap ae-brass-corner-cap--tl" aria-hidden="true" />
              <span className="ae-brass-corner-cap ae-brass-corner-cap--tr" aria-hidden="true" />
              <span className="ae-brass-corner-cap ae-brass-corner-cap--bl" aria-hidden="true" />
              <span className="ae-brass-corner-cap ae-brass-corner-cap--br" aria-hidden="true" />
            </>
          )}

          {/* LAYER 4: Raised Dimensional Front Emblem (Rises Outward 5-10px on Hover!) */}
          <span className="ae-raised-emblem-plinth">
            <span className="ae-standoff-shadow" aria-hidden="true" />
            <ToolEmblemIcon icon={tool.icon} className="ae-v3-emblem-svg" />
          </span>

          {/* Restrained Crimson Selection Marker */}
          <span className="ae-v3-crimson-index" aria-hidden="true" />
        </span>

        {/* LAYER 5: Physically Mounted Engraved Antique-Brass Nameplate */}
        <span className="ae-v3-brass-plate">
          <span className="ae-engraved-rivet ae-engraved-rivet--l" aria-hidden="true" />
          <span className="ae-engraved-rivet ae-engraved-rivet--r" aria-hidden="true" />
          <span className="ae-v3-plate-title">{spec.label}</span>
          <span className="ae-v3-plate-sub">{spec.sub}</span>
        </span>
      </button>
    </div>
  );
}

/**
 * EliteFiveWall V3 — Living Continental Instrument Wall.
 * Five 2.5D physically mounted engineering instruments (Python, GitHub, Unreal Engine, FastAPI, Docker)
 * in a curated 12-column 3 + 2 composition under three irregular flickering brass picture lights,
 * linked by corridor-routed crimson threads and zero-rerender depth parallax.
 */
export default function EliteFiveWall({
  reducedMotion = false,
  selectedId = null,
  activeThreadId = null,
  connectedIds = new Set(),
  onSelectItem,
  onHoverId,
}) {
  const wallRef = useRef(null);
  const rafParallaxRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: wallRef,
    offset: ['start 92%', 'end 14%'],
  });

  // Reversible enter & exit scroll choreography (keeps controls responsive)
  const wallOpacity = useTransform(scrollYProgress, [0, 0.16, 0.88, 1], [0.42, 1, 1, 0.86]);
  const titleY = useTransform(scrollYProgress, [0.04, 0.24], [14, 0]);
  const titleSweepX = useTransform(scrollYProgress, [0.08, 0.42], ['-65%', '135%']);
  const titleSweepOpacity = useTransform(scrollYProgress, [0.08, 0.24, 0.42], [0, 0.52, 0]);
  const lampsOpacity = useTransform(scrollYProgress, [0.1, 0.3], [0.28, 1]);
  const upperY = useTransform(scrollYProgress, [0.16, 0.42], [18, 0]);
  const lowerY = useTransform(scrollYProgress, [0.22, 0.52], [22, 0]);

  // Zero-rerender pointer depth parallax (max 3px distant background/reflection shift)
  const handlePointerMove = useCallback(
    (e) => {
      if (reducedMotion || !wallRef.current) return;
      const el = wallRef.current;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

      if (rafParallaxRef.current !== null) {
        window.cancelAnimationFrame(rafParallaxRef.current);
      }
      rafParallaxRef.current = window.requestAnimationFrame(() => {
        rafParallaxRef.current = null;
        el.style.setProperty('--ae-px', `${(nx * 3).toFixed(2)}px`);
        el.style.setProperty('--ae-py', `${(ny * 2.5).toFixed(2)}px`);
      });
    },
    [reducedMotion]
  );

  const handlePointerLeave = useCallback(() => {
    if (!wallRef.current) return;
    wallRef.current.style.setProperty('--ae-px', '0px');
    wallRef.current.style.setProperty('--ae-py', '0px');
  }, []);

  useEffect(() => {
    return () => {
      if (rafParallaxRef.current !== null) {
        window.cancelAnimationFrame(rafParallaxRef.current);
      }
    };
  }, []);

  const byId = Object.fromEntries(
    ELITE_FIVE_IDS.map((id) => [id, ARSENAL_TOOLS.find((t) => t.id === id)])
  );
  const eliteEdges = ARSENAL_RELATIONSHIPS.filter((r) => r.bay === 'elite');

  const focusedZone =
    (activeThreadId && EXHIBIT_SPECS[activeThreadId]?.lampZone) || null;

  return (
    <motion.section
      ref={wallRef}
      id="arsenal-bay-elite"
      onMouseMove={handlePointerMove}
      onMouseLeave={handlePointerLeave}
      style={reducedMotion ? undefined : { opacity: wallOpacity }}
      className="ae-bay ae-featured-wall"
      aria-labelledby="ae-continental-wall-heading"
    >
      {/* Background Depth Layer: Aged Walnut Panelling + Architectural Steel Mullions */}
      <div className="ae-wall-planks ae-parallax-bg" aria-hidden="true">
        <span className="ae-wall-seam ae-wall-seam--1" />
        <span className="ae-wall-seam ae-wall-seam--2" />
        <span className="ae-wall-seam ae-wall-seam--3" />
        <span className="ae-wall-seam ae-wall-seam--4" />
        <span className="ae-wall-lower-bounce" />
        <span className="ae-wall-crimson-edge-recess" />
      </div>

      {/* Raised Physically Mounted Antique-Brass Heading with One-Pass Scroll Sheen */}
      <motion.header
        style={reducedMotion ? undefined : { y: titleY }}
        className="ae-raised-header"
      >
        <div className="ae-raised-lettering-wrap">
          <h3 id="ae-continental-wall-heading" className="ae-raised-continental">
            THE CONTINENTAL
          </h3>
          {!reducedMotion && (
            <motion.span
              style={{ x: titleSweepX, opacity: titleSweepOpacity }}
              className="ae-title-scroll-sheen"
              aria-hidden="true"
            />
          )}
        </div>
        <span className="ae-raised-sub">ENGINEERING ARMORY</span>
        <div className="ae-raised-divider" aria-hidden="true">
          <span className="ae-raised-pin" />
          <span className="ae-raised-line" />
          <span className="ae-raised-diamond" />
          <span className="ae-raised-line" />
          <span className="ae-raised-pin" />
        </div>
      </motion.header>

      {/* Three Sculpted Brass Continental Gallery Picture Lights with Independent Tungsten Flicker */}
      <motion.div
        style={reducedMotion ? undefined : { opacity: lampsOpacity }}
        className="ae-gallery-lights-bar"
        aria-hidden="true"
      >
        {/* Left Fixture: Targets Python + Upper Left / FastAPI shoulder */}
        <div className={`ae-g-lamp ae-g-lamp--left ${focusedZone === 'left' ? 'is-boosted' : ''}`}>
          <div className="ae-g-lamp-escutcheon">
            <span className="ae-lamp-arm ae-lamp-arm--l" />
            <span className="ae-lamp-arm ae-lamp-arm--r" />
          </div>
          <div className="ae-g-lamp-housing">
            <span className="ae-g-lamp-reflector" />
            <span className="ae-g-lamp-bulb" />
          </div>
          <span className="ae-g-lamp-cone ae-g-lamp-cone--left" />
        </div>

        {/* Center Fixture: Targets GitHub + Central Corridor */}
        <div className={`ae-g-lamp ae-g-lamp--center ${focusedZone === 'center' ? 'is-boosted' : ''}`}>
          <div className="ae-g-lamp-escutcheon">
            <span className="ae-lamp-arm ae-lamp-arm--l" />
            <span className="ae-lamp-arm ae-lamp-arm--r" />
          </div>
          <div className="ae-g-lamp-housing">
            <span className="ae-g-lamp-reflector" />
            <span className="ae-g-lamp-bulb" />
          </div>
          <span className="ae-g-lamp-cone ae-g-lamp-cone--center" />
        </div>

        {/* Right Fixture: Targets Unreal Engine + Lower Right / Docker shoulder */}
        <div className={`ae-g-lamp ae-g-lamp--right ${focusedZone === 'right' ? 'is-boosted' : ''}`}>
          <div className="ae-g-lamp-escutcheon">
            <span className="ae-lamp-arm ae-lamp-arm--l" />
            <span className="ae-lamp-arm ae-lamp-arm--r" />
          </div>
          <div className="ae-g-lamp-housing">
            <span className="ae-g-lamp-reflector" />
            <span className="ae-g-lamp-bulb" />
          </div>
          <span className="ae-g-lamp-cone ae-g-lamp-cone--right" />
        </div>
      </motion.div>

      {/* Corridor-Routed SVG Investigation Threads Attached to Physical Anchor Pins */}
      <EvidenceThread
        containerRef={wallRef}
        edges={eliteEdges}
        activeId={activeThreadId}
      />

      {/* Shared 12-Column Curated Exhibit Grid: 1-4 | 5-8 | 9-12 and 3-6 | 7-10 */}
      <div className="ae-grid-12 ae-v3-stage-grid">
        {['python', 'github', 'unreal'].map((id) => {
          const tool = byId[id];
          const spec = EXHIBIT_SPECS[id];
          if (!tool || !spec) return null;
          return (
            <motion.div
              key={id}
              style={reducedMotion ? undefined : { y: upperY }}
              className={`${spec.gridClass} ae-exhibit-cell`}
            >
              <LivingInstrumentMount
                tool={tool}
                spec={spec}
                selected={selectedId === id}
                connected={connectedIds.has(id)}
                onSelect={onSelectItem}
                onHover={onHoverId}
              />
            </motion.div>
          );
        })}

        {['fastapi', 'docker'].map((id) => {
          const tool = byId[id];
          const spec = EXHIBIT_SPECS[id];
          if (!tool || !spec) return null;
          return (
            <motion.div
              key={id}
              style={reducedMotion ? undefined : { y: lowerY }}
              className={`${spec.gridClass} ae-exhibit-cell`}
            >
              <LivingInstrumentMount
                tool={tool}
                spec={spec}
                selected={selectedId === id}
                connected={connectedIds.has(id)}
                onSelect={onSelectItem}
                onHover={onHoverId}
              />
            </motion.div>
          );
        })}
      </div>
    </motion.section>
  );
}
