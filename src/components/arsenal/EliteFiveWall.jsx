import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion';
import AsciiEmblemCanvas from './AsciiEmblemCanvas';
import { ASCII_LOGO_GRIDS } from './asciiLogoGrids';
import { ARSENAL_TOOLS, ELITE_FIVE_IDS } from './arsenalTools';
import { ARSENAL_RELATIONSHIPS } from './arsenalRelationships';

const TOP_ROW_SPECS = [
  { id: 'python', num: '01', title: 'PYTHON', sub: 'PROGRAMMING & AUTOMATION' },
  { id: 'github', num: '02', title: 'GITHUB', sub: 'SOURCE CONTROL & REPOSITORIES' },
  { id: 'unreal', num: '03', title: 'UNREAL ENGINE', sub: 'REAL-TIME 3D SYSTEMS' },
];

const BOTTOM_ROW_SPECS = [
  { id: 'fastapi', num: '04', title: 'FASTAPI', sub: 'BACKEND APIs & SERVICES' },
  { id: 'docker', num: '05', title: 'DOCKER', sub: 'CONTAINERS & DEPLOYMENT' },
];

const TITLE_TEXT = 'THE CONTINENTAL';
const DECODE_GLYPHS = '01@#%&*X';

function AsciiTerminalCard({
  spec,
  tool,
  grid,
  selected,
  connected,
  dimmed,
  reducedMotion,
  paused,
  assembleProgress,
  onSelect,
  onHover,
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <button
      type="button"
      onClick={() => onSelect?.(tool, 'tool')}
      onMouseEnter={() => {
        setHovered(true);
        onHover?.(spec.id);
      }}
      onMouseLeave={() => {
        setHovered(false);
        onHover?.(null);
      }}
      onFocus={() => {
        setHovered(true);
        onHover?.(spec.id);
      }}
      onBlur={() => {
        setHovered(false);
        onHover?.(null);
      }}
      aria-pressed={selected}
      aria-label={`Inspect ${spec.num} ${spec.title} — ${spec.sub}`}
      className={[
        'ascii-terminal-card',
        selected ? 'is-selected' : '',
        connected ? 'is-connected' : '',
        dimmed ? 'is-dimmed' : '',
        hovered ? 'is-hovered' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* Thin double-line terminal corners & borders */}
      <span className="ascii-border-outer" aria-hidden="true" />
      <span className="ascii-border-inner" aria-hidden="true" />
      <span className="ascii-corner ascii-corner--tl" aria-hidden="true">╔</span>
      <span className="ascii-corner ascii-corner--tr" aria-hidden="true">╗</span>
      <span className="ascii-corner ascii-corner--bl" aria-hidden="true">╚</span>
      <span className="ascii-corner ascii-corner--br" aria-hidden="true">╝</span>

      <span className="ascii-card-index" aria-hidden="true">{spec.num}</span>

      <span className="ascii-canvas-wrap">
        <AsciiEmblemCanvas
          grid={grid}
          progress={reducedMotion ? 1 : assembleProgress}
          hovered={hovered || selected || connected}
          reducedMotion={reducedMotion}
          paused={paused}
        />
      </span>

      <span className="ascii-dashed-rule" aria-hidden="true" />

      <span className="ascii-card-meta">
        <span className="ascii-card-title">{spec.title}</span>
        <span className="ascii-card-sub">{spec.sub}</span>
      </span>
    </button>
  );
}

/**
 * EliteFiveWall — THE CONTINENTAL: ENGINEERING ARMORY (TRUE ASCII TERMINAL REDESIGN)
 * Restores the authoritative Reference A 3-above-2 ASCII terminal composition:
 *   - Equal visual weight across all 5 emblems (NO oversized hero medallion or metallic housings!)
 *   - Real typographic ASCII character grids modulated by UE 5.8 luminance source passes
 *   - Abstract crimson-black UE 5.8 atmospheric background video + static WebP fallback
 *   - Double-line terminal borders, animated dashed ASCII pathways, cursor spring physics,
 *     reversible 6-stage scroll choreography, and full InspectionDrawer / accessibility support.
 */
export default function EliteFiveWall({
  reducedMotion = false,
  selectedId = null,
  activeThreadId = null,
  connectedIds = new Set(),
  onSelectItem,
  onHoverId,
}) {
  const sectionRef = useRef(null);
  const [paused, setPaused] = useState(false);
  const [topProgress, setTopProgress] = useState(reducedMotion ? 1 : 0.92);
  const [botProgress, setBotProgress] = useState(reducedMotion ? 1 : 0.92);
  const [headerText, setHeaderText] = useState(TITLE_TEXT);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 92%', 'end 12%'],
  });

  const frameOpacity = useTransform(scrollYProgress, [0, 0.1, 0.92, 1], [0.85, 1, 1, 0.88]);
  const pathwayOpacity = useTransform(scrollYProgress, [0.16, 0.36], [0.45, 1]);

  // Reversible scroll-driven emblem assembly progress + header decode reveal
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (reducedMotion) return;
    const tp = Math.max(0.45, Math.min(1, (v + 0.05) / 0.24));
    const bp = Math.max(0.35, Math.min(1, (v - 0.04) / 0.24));
    setTopProgress(tp);
    setBotProgress(bp);

    const reveal = Math.max(0, Math.min(1, (v - 0.02) / 0.18));
    const lockedCount = Math.round(reveal * TITLE_TEXT.length);
    if (lockedCount >= TITLE_TEXT.length) {
      setHeaderText(TITLE_TEXT);
    } else {
      const next = TITLE_TEXT.split('')
        .map((ch, idx) => {
          if (ch === ' ' || idx < lockedCount) return ch;
          return DECODE_GLYPHS[(idx * 7 + Math.floor(v * 40)) % DECODE_GLYPHS.length];
        })
        .join('');
      setHeaderText(next);
    }
  });

  // Suspend canvas loops when offscreen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const obs = new IntersectionObserver(
      ([entry]) => setPaused(!entry?.isIntersecting),
      { rootMargin: '120px 0px', threshold: 0.01 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const toolById = useMemo(
    () => Object.fromEntries(ELITE_FIVE_IDS.map((id) => [id, ARSENAL_TOOLS.find((t) => t.id === id)])),
    []
  );

  const activeEdges = useMemo(() => {
    if (!activeThreadId) return new Set();
    return new Set(
      ARSENAL_RELATIONSHIPS.filter(
        (rel) => rel.bay === 'elite' && (rel.sourceId === activeThreadId || rel.targetId === activeThreadId)
      ).map((r) => r.id)
    );
  }, [activeThreadId]);

  const isEdgeLit = useCallback((edgeId) => activeEdges.has(edgeId), [activeEdges]);

  const renderCard = (spec, prog) => {
    const isSelected = selectedId === spec.id;
    const isConnected = connectedIds.has(spec.id);
    const hasFocus = Boolean(activeThreadId);
    const isDimmed = hasFocus && activeThreadId !== spec.id && !isConnected;
    return (
      <AsciiTerminalCard
        key={spec.id}
        spec={spec}
        tool={toolById[spec.id]}
        grid={ASCII_LOGO_GRIDS[spec.id]}
        selected={isSelected}
        connected={isConnected}
        dimmed={isDimmed}
        reducedMotion={reducedMotion}
        paused={paused}
        assembleProgress={prog}
        onSelect={onSelectItem}
        onHover={onHoverId}
      />
    );
  };

  return (
    <section
      ref={sectionRef}
      id="arsenal-bay-elite"
      className="ae-bay ascii-armory-section"
      aria-labelledby="ae-continental-wall-heading"
    >
      {/* Abstract Crimson-Black Unreal Engine 5.8 Atmospheric Background */}
      <div className="ascii-bg-layer" aria-hidden="true">
        {!reducedMotion ? (
          <video
            src={`${import.meta.env.BASE_URL}ascii-armory/ascii_atmosphere_bg.webm`}
            poster={`${import.meta.env.BASE_URL}ascii-armory/ascii_atmosphere_static.webp`}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            className="ascii-bg-video"
          />
        ) : (
          <img
            src={`${import.meta.env.BASE_URL}ascii-armory/ascii_atmosphere_static.webp`}
            alt=""
            width={1280}
            height={720}
            decoding="async"
            className="ascii-bg-video"
          />
        )}
        <div className="ascii-bg-overlay" />
        <div className="ascii-bg-scanlines" />
        <div className="ascii-bg-fragments">
          <span className="ascii-frag ascii-frag--1">01://SYS_INIT</span>
          <span className="ascii-frag ascii-frag--2">::0xA62B::</span>
          <span className="ascii-frag ascii-frag--3">[NODE_SYNC]</span>
          <span className="ascii-frag ascii-frag--4">--//ARMORY</span>
        </div>
      </div>

      <motion.div
        style={reducedMotion ? undefined : { opacity: frameOpacity }}
        className="ascii-inner"
      >
        {/* Reference A Double-Line ASCII Title Frame */}
        <header className="ascii-title-box">
          <span className="ascii-border-outer" aria-hidden="true" />
          <span className="ascii-border-inner" aria-hidden="true" />
          <span className="ascii-corner ascii-corner--tl" aria-hidden="true">╔</span>
          <span className="ascii-corner ascii-corner--tr" aria-hidden="true">╗</span>
          <span className="ascii-corner ascii-corner--bl" aria-hidden="true">╚</span>
          <span className="ascii-corner ascii-corner--br" aria-hidden="true">╝</span>
          <h3 id="ae-continental-wall-heading" className="ascii-title">
            {reducedMotion ? TITLE_TEXT : headerText}
          </h3>
          <span className="ascii-title-divider" aria-hidden="true" />
          <p className="ascii-subtitle">ENGINEERING ARMORY</p>
        </header>

        {/* Reference A 3-Above-2 Terminal Grid + Animated Dashed ASCII Connection Pathways */}
        <div className="ascii-matrix">
          <div className="ascii-row ascii-row--top">
            {TOP_ROW_SPECS.map((spec) => renderCard(spec, topProgress))}
          </div>

          {/* Animated ASCII Dashed Network Conduit Connector Band */}
          <motion.div
            style={reducedMotion ? undefined : { opacity: pathwayOpacity }}
            className="ascii-pathways"
            aria-hidden="true"
          >
            <svg viewBox="0 0 960 72" preserveAspectRatio="none" className="ascii-pathways-svg">
              {/* Top-left (01) -> Bottom-left (04) & Top-middle (02) */}
              <path
                d="M 160 0 L 160 36 L 320 36 L 320 72"
                className={`ascii-path-line ${isEdgeLit('rel-python-fastapi') ? 'is-lit' : ''}`}
              />
              {/* Top-center (02) -> hub */}
              <path
                d="M 480 0 L 480 72"
                className={`ascii-path-line ${isEdgeLit('rel-python-github') || isEdgeLit('rel-github-unreal') ? 'is-lit' : ''}`}
              />
              {/* Top-right (03) -> Bottom-right (05) */}
              <path
                d="M 800 0 L 800 36 L 640 36 L 640 72"
                className={`ascii-path-line ${isEdgeLit('rel-github-docker') ? 'is-lit' : ''}`}
              />
              {/* Horizontal link across center */}
              <path
                d="M 320 36 L 640 36"
                className={`ascii-path-line ${isEdgeLit('rel-fastapi-docker') || isEdgeLit('rel-fastapi-github') ? 'is-lit' : ''}`}
              />
            </svg>
            <span className={`ascii-node-tag ascii-node-tag--l ${isEdgeLit('rel-python-fastapi') ? 'is-lit' : ''}`}>---+---</span>
            <span className={`ascii-node-tag ascii-node-tag--c ${activeEdges.size > 0 ? 'is-lit' : ''}`}>---[X]---</span>
            <span className={`ascii-node-tag ascii-node-tag--r ${isEdgeLit('rel-github-docker') ? 'is-lit' : ''}`}>···&gt;···</span>
          </motion.div>

          <div className="ascii-row ascii-row--bottom">
            {BOTTOM_ROW_SPECS.map((spec) => renderCard(spec, botProgress))}
          </div>
        </div>

        <footer className="ascii-registry-footer" aria-hidden="true">
          ═══ [ CLASSIFIED SYSTEM REGISTRY // 05 ACTIVE ] ═══
        </footer>
      </motion.div>
    </section>
  );
}
