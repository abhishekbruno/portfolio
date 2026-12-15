import React from 'react';
import { motion } from 'framer-motion';
import { ToolEmblemIcon } from './ArsenalIcons';
import InstrumentMount from './InstrumentMount';
import { CREATIVE_SECONDARY_IDS, getToolById } from './arsenalTools';

/**
 * CreativeWorkshop — Block 05 / Bay 04: Asymmetric 12-col Creative Engineering Studio.
 * Cols 1-7: Heavy blackened-steel & antique-brass Unreal Engine centerpiece paired with
 * a pinned architectural drafting schematic & shader study (never a big empty black card).
 * Cols 8-12: Three subordinate studio exhibits (Blender, Three.js, Figma) stacked cleanly.
 */
export default function CreativeWorkshop({
  reducedMotion = false,
  selectedId = null,
  connectedIds = new Set(),
  onSelectItem,
  onHoverId,
}) {
  const unreal = getToolById('unreal');
  const secondaryTools = CREATIVE_SECONDARY_IDS.map(getToolById).filter(Boolean);

  const isUnrealSelected = selectedId === 'unreal';
  const isUnrealConnected = connectedIds.has('unreal');

  return (
    <motion.section
      id="arsenal-bay-creative"
      initial={reducedMotion ? false : { opacity: 0.25, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 0.08 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="ae-bay ae-bay-creative"
      aria-labelledby="ae-creative-heading"
    >
      <div className="ae-bay-header">
        <div>
          <span className="ae-bay-kicker">BAY 04 // THE CREATIVE WORKSHOP</span>
          <h3 id="ae-creative-heading" className="ae-bay-title">
            ENGINE &amp; CREATIVE SYSTEMS
          </h3>
        </div>
        <span className="ae-bay-subtitle">REAL-TIME ENVIRONMENTS // VISUAL ENGINEERING</span>
      </div>

      <div className="ae-workshop-room">
        <div className="ae-grid-12 ae-creative-grid">
          {/* Columns 1-7: Unreal Engine Main Exhibition Monolith + Blueprint Material Study */}
          {unreal && (
            <div className="col-span-12 lg:col-span-7 ae-creative-centerpiece-col">
              <button
                type="button"
                onClick={() => onSelectItem?.(unreal, 'tool')}
                onMouseEnter={() => onHoverId?.(unreal.id)}
                onMouseLeave={() => onHoverId?.(null)}
                onFocus={() => onHoverId?.(unreal.id)}
                onBlur={() => onHoverId?.(null)}
                aria-pressed={isUnrealSelected}
                aria-label={`Inspect ${unreal.name} main creative workshop centerpiece`}
                className={`ae-unreal-bench ${isUnrealSelected ? 'is-selected' : ''} ${isUnrealConnected ? 'is-connected' : ''}`}
              >
                <span className="ae-bench-spot" aria-hidden="true" />
                <span className="ae-bolt ae-bolt--tl" aria-hidden="true" />
                <span className="ae-bolt ae-bolt--tr" aria-hidden="true" />
                <span className="ae-bolt ae-bolt--bl" aria-hidden="true" />
                <span className="ae-bolt ae-bolt--br" aria-hidden="true" />

                <div className="ae-unreal-split">
                  {/* Dimensional Center Emblem & Brass Caliper Ring */}
                  <div className="ae-unreal-emblem-zone">
                    <div className="ae-unreal-turbine-ring">
                      <ToolEmblemIcon icon="unreal" className="ae-unreal-hero-svg" />
                    </div>
                    <div className="ae-unreal-plaque">
                      <span className="ae-nameplate-title">UNREAL ENGINE</span>
                      <span className="ae-nameplate-cat">REAL-TIME 3D ENGINE // EDITOR IPC</span>
                    </div>
                  </div>

                  {/* Secondary Pinned Blueprint & Material Reference Sheet */}
                  <div className="ae-blueprint-study" aria-hidden="true">
                    <span className="ae-blueprint-tack ae-blueprint-tack--l" />
                    <span className="ae-blueprint-tack ae-blueprint-tack--r" />
                    <div className="ae-blueprint-head">
                      <span>DRAFT // IPC-04</span>
                      <span>SCENE AUTOMATION STUDY</span>
                    </div>
                    <svg viewBox="0 0 220 112" className="ae-blueprint-svg" fill="none">
                      <rect x="8" y="8" width="204" height="96" stroke="#857054" strokeWidth="0.8" strokeDasharray="3 3" />
                      <circle cx="64" cy="56" r="30" stroke="#c9a776" strokeWidth="1" />
                      <circle cx="64" cy="56" r="18" stroke="#c41e37" strokeWidth="0.9" strokeDasharray="2 2" />
                      <line x1="22" y1="56" x2="106" y2="56" stroke="#9b8970" strokeWidth="0.7" />
                      <line x1="64" y1="16" x2="64" y2="96" stroke="#9b8970" strokeWidth="0.7" />
                      <rect x="122" y="24" width="76" height="24" stroke="#b5976b" strokeWidth="0.85" />
                      <line x1="128" y1="33" x2="184" y2="33" stroke="#d8cdb8" strokeWidth="0.9" />
                      <line x1="128" y1="40" x2="168" y2="40" stroke="#8e8275" strokeWidth="0.8" />
                      <path d="M94 56 L122 36 M122 76 L194 76" stroke="#c41e37" strokeWidth="1" />
                      <rect x="122" y="64" width="76" height="24" stroke="#7d8492" strokeWidth="0.8" />
                      <line x1="128" y1="73" x2="188" y2="73" stroke="#b9c0cc" strokeWidth="0.85" />
                      <line x1="128" y1="80" x2="174" y2="80" stroke="#777e8a" strokeWidth="0.8" />
                    </svg>
                    <p className="ae-blueprint-caption">
                      Callable actor transforms, viewport tooling &amp; PBR surface calibration integrated via MCP (`Unreal Codex Bridge`).
                    </p>
                  </div>
                </div>
              </button>
            </div>
          )}

          {/* Columns 8-12: Three Subordinate Studio Instruments Vertical Stack */}
          <div className="col-span-12 lg:col-span-5 ae-creative-stack">
            <div className="ae-creative-stack-header">
              <span>STUDIO &amp; GRAPHICS TOOLCHAIN</span>
            </div>
            {secondaryTools.map((tool) => (
              <InstrumentMount
                key={tool.id}
                tool={tool}
                mountStyle="studio-secondary"
                selected={selectedId === tool.id}
                connected={connectedIds.has(tool.id)}
                hideThreadPin
                onSelect={onSelectItem}
                onHover={onHoverId}
              />
            ))}
          </div>
        </div>
      </div>
    </motion.section>
  );
}
