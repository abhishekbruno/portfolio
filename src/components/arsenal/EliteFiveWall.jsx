import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion';
import AsciiEmblemCanvas from './AsciiEmblemCanvas';
import { ASCII_LOGO_GRIDS } from './asciiLogoGrids';
import { ARSENAL_TOOLS, ELITE_FIVE_IDS } from './arsenalTools';
import { ARSENAL_RELATIONSHIPS } from './arsenalRelationships';

const TOP_ROW_SPECS = [
  { id: 'python', num: '01', domain: 'AUTOMATION', title: 'PYTHON', sub: 'Programming & Automation' },
  { id: 'github', num: '02', domain: 'SOURCE CTRL', title: 'GITHUB', sub: 'Source Control & Repositories' },
  { id: 'unreal', num: '03', domain: 'REAL-TIME 3D', title: 'UNREAL ENGINE', sub: 'Real-Time 3D Systems' },
];

const BOTTOM_ROW_SPECS = [
  { id: 'fastapi', num: '04', domain: 'BACKEND API', title: 'FASTAPI', sub: 'Backend APIs & Services' },
  { id: 'docker', num: '05', domain: 'CONTAINERS', title: 'DOCKER', sub: 'Containers & Deployment' },
];

const TITLE_TEXT = 'THE CONTINENTAL';
const DECODE_GLYPHS = '01@#%&*X';

function AsciiNode({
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
      {/* Sleek open-edge double-line corner ticks (NO heavy rectangular box!) */}
      <span className="ascii-tick ascii-tick--tl" aria-hidden="true" />
      <span className="ascii-tick ascii-tick--tr" aria-hidden="true" />
      <span className="ascii-tick ascii-tick--bl" aria-hidden="true" />
      <span className="ascii-tick ascii-tick--br" aria-hidden="true" />
      <span className="ascii-node-hairline" aria-hidden="true" />

      <span className="ascii-node-head">
        <span className="ascii-card-index">{spec.num} // {spec.domain}</span>
        <span className="ascii-card-status">[ ACTIVE ]</span>
      </span>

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
 * EliteFiveWall — THE CONTINENTAL: CLASSIFIED ENGINEERING SYSTEMS
 * High-density aspect-ratio-locked 3-above-2 ASCII terminal reconstruction:
 *   - Exact 1:1 circular geometry on GitHub & Unreal Engine emblems (60x36 HIGH / 42x25 MED)
 *   - Open-edge fine double-line technical frames replacing heavy boxes
 *   - Bright orthogonal ASCII connection network (`─────┬─────`, `═══[X]═══`, `·····>·····`)
 *   - UE 5.8 abstract crimson-black atmospheric haze backdrop via import.meta.env.BASE_URL
 *   - Scroll-driven decode & per-logo assembly choreography, cursor spring physics, full accessibility.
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
  const [topProgress, setTopProgress] = useState(1);
  const [botProgress, setBotProgress] = useState(1);
  const [headerText, setHeaderText] = useState(TITLE_TEXT);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 90%', 'end 10%'],
  });

  const frameOpacity = useTransform(scrollYProgress, [0, 0.08, 0.94, 1], [0.9, 1, 1, 0.9]);
  const pathwayOpacity = useTransform(scrollYProgress, [0.12, 0.3], [0.65, 1]);

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (reducedMotion) return;
    setTopProgress(Math.max(0.55, Math.min(1, (v + 0.08) / 0.22)));
    setBotProgress(Math.max(0.45, Math.min(1, (v - 0.02) / 0.24)));
    const lockedCount = Math.round(Math.max(0, Math.min(1, (v + 0.05) / 0.16)) * TITLE_TEXT.length);
    if (lockedCount >= TITLE_TEXT.length) {
      setHeaderText(TITLE_TEXT);
    } else {
      setHeaderText(
        TITLE_TEXT.split('')
          .map((ch, idx) => (ch === ' ' || idx < lockedCount ? ch : DECODE_GLYPHS[(idx * 7 + Math.floor(v * 40)) % DECODE_GLYPHS.length]))
          .join('')
      );
    }
  });

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const obs = new IntersectionObserver(([entry]) => setPaused(!entry?.isIntersecting), {
      rootMargin: '120px 0px',
      threshold: 0.01,
    });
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

  const renderNode = (spec, prog) => {
    const isSelected = selectedId === spec.id;
    const isConnected = connectedIds.has(spec.id);
    const hasFocus = Boolean(activeThreadId);
    const isDimmed = hasFocus && activeThreadId !== spec.id && !isConnected;
    return (
      <AsciiNode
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
      </div>

      <motion.div style={reducedMotion ? undefined : { opacity: frameOpacity }} className="ascii-inner">
        <header className="ascii-title-box">
          <span className="ascii-tick ascii-tick--tl" aria-hidden="true" />
          <span className="ascii-tick ascii-tick--tr" aria-hidden="true" />
          <span className="ascii-tick ascii-tick--bl" aria-hidden="true" />
          <span className="ascii-tick ascii-tick--br" aria-hidden="true" />
          <h3 id="ae-continental-wall-heading" className="ascii-title">
            {reducedMotion ? TITLE_TEXT : headerText}
          </h3>
          <span className="ascii-title-divider" aria-hidden="true" />
          <p className="ascii-subtitle">ENGINEERING ARMORY</p>
        </header>

        <div className="ascii-matrix">
          <div className="ascii-row ascii-row--top">
            {TOP_ROW_SPECS.map((spec) => renderNode(spec, topProgress))}
          </div>

          <motion.div
            style={reducedMotion ? undefined : { opacity: pathwayOpacity }}
            className="ascii-pathways"
            aria-hidden="true"
          >
            <svg viewBox="0 0 1120 68" preserveAspectRatio="none" className="ascii-pathways-svg">
              <path
                d="M 186 0 L 186 34 L 368 34 L 368 68"
                className={`ascii-path-line ${isEdgeLit('rel-python-fastapi') ? 'is-lit' : ''}`}
              />
              <path
                d="M 560 0 L 560 34"
                className={`ascii-path-line ${isEdgeLit('rel-python-github') || isEdgeLit('rel-github-unreal') ? 'is-lit' : ''}`}
              />
              <path
                d="M 934 0 L 934 34 L 752 34 L 752 68"
                className={`ascii-path-line ${isEdgeLit('rel-github-docker') ? 'is-lit' : ''}`}
              />
              <path
                d="M 368 34 L 752 34"
                className={`ascii-path-line ${isEdgeLit('rel-fastapi-docker') || isEdgeLit('rel-fastapi-github') ? 'is-lit' : ''}`}
              />
            </svg>
            <span className={`ascii-node-tag ascii-node-tag--l ${isEdgeLit('rel-python-fastapi') ? 'is-lit' : ''}`}>─────┬─────</span>
            <span className={`ascii-node-tag ascii-node-tag--c ${activeEdges.size > 0 ? 'is-lit' : ''}`}>═══[X]═══</span>
            <span className={`ascii-node-tag ascii-node-tag--r ${isEdgeLit('rel-github-docker') ? 'is-lit' : ''}`}>·····&gt;·····</span>
          </motion.div>

          <div className="ascii-row ascii-row--bottom">
            {BOTTOM_ROW_SPECS.map((spec) => renderNode(spec, botProgress))}
          </div>
        </div>

        <footer className="ascii-registry-footer" aria-hidden="true">
          ─── [ CLASSIFIED ENGINEERING SYSTEMS // 05 NODES ] ───
        </footer>
      </motion.div>
    </section>
  );
}
