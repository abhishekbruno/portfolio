import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { ToolEmblemIcon } from './ArsenalIcons';
import EvidenceThread from './EvidenceThread';
import { ARSENAL_RELATIONSHIPS } from './arsenalRelationships';
import { INTELLIGENCE_TOOL_IDS, WORKFLOW_CONCEPTS, getToolById } from './arsenalTools';

/**
 * IntelligenceDivision — Block 04 / Bay 03: Classified engineering agents & protocols wall.
 * Strictly excludes ChatGPT and Gemini. Displays OpenAI Codex, MCP / FastMCP, UiPath RPA,
 * plus 5 pinned engineering workflow concepts linked by physical red evidence threads.
 */
export default function IntelligenceDivision({
  reducedMotion = false,
  selectedId = null,
  activeThreadId = null,
  connectedIds = new Set(),
  onSelectItem,
  onHoverId,
}) {
  const intelRef = useRef(null);
  const principals = INTELLIGENCE_TOOL_IDS.map(getToolById).filter(Boolean);
  const intelEdges = ARSENAL_RELATIONSHIPS.filter((r) => r.bay === 'intelligence');

  const exhibitionStyleMap = {
    codex: {
      colSpan: 'col-span-12 lg:col-span-4',
      variantClass: 'ae-intel-box--dossier',
      dossierTab: 'ARCHIVE // CODEX-01',
      annotation: 'STRUCTURED TOOL-CALLING AGENT',
      bodyCopy: 'Software engineering agent and development workflow tooling.',
    },
    mcp: {
      colSpan: 'col-span-12 lg:col-span-4',
      variantClass: 'ae-intel-box--protocol',
      dossierTab: 'PROTOCOL // JSON-SCHEMA IPC',
      annotation: 'DETERMINISTIC ENGINE & API PROTOCOL',
      bodyCopy: 'Typed JSON-Schema protocol exposing verified runtime endpoints to agents.',
    },
    uipath: {
      colSpan: 'col-span-12 lg:col-span-4',
      variantClass: 'ae-intel-box--rpa',
      dossierTab: 'STUDIO // ROBOTIC PROCESS FLOW',
      annotation: 'ENTERPRISE PROCESS AUTOMATION',
      bodyCopy: 'Desktop automation studio orchestrating OCR extraction and cross-app workflows.',
    },
  };

  return (
    <motion.section
      id="arsenal-bay-intelligence"
      initial={reducedMotion ? false : { opacity: 0.25, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 0.08 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="ae-bay ae-bay-intelligence"
      aria-labelledby="ae-intel-heading"
    >
      <div className="ae-bay-header">
        <div>
          <span className="ae-bay-kicker">BAY 03 // THE INTELLIGENCE DIVISION</span>
          <h3 id="ae-intel-heading" className="ae-bay-title">
            AUTOMATION &amp; PROTOCOLS
          </h3>
        </div>
        <span className="ae-bay-subtitle">
          ENGINEERING AGENTS // PROCESS AUTOMATION // SYSTEM INTEGRATION
        </span>
      </div>

      <div ref={intelRef} className="ae-intel-wall">
        <EvidenceThread
          containerRef={intelRef}
          edges={intelEdges}
          activeId={activeThreadId}
        />

        {/* Upper Principal Classified Exhibits */}
        <div className="ae-grid-12 ae-intel-principals">
          {principals.map((tool) => {
            const meta = exhibitionStyleMap[tool.id];
            const isSelected = selectedId === tool.id;
            const isConnected = connectedIds.has(tool.id);

            return (
              <div key={tool.id} className={meta.colSpan}>
                <button
                  type="button"
                  onClick={() => onSelectItem?.(tool, 'tool')}
                  onMouseEnter={() => onHoverId?.(tool.id)}
                  onMouseLeave={() => onHoverId?.(null)}
                  onFocus={() => onHoverId?.(tool.id)}
                  onBlur={() => onHoverId?.(null)}
                  aria-pressed={isSelected}
                  className={`ae-intel-box ${meta.variantClass} ${isSelected ? 'is-selected' : ''} ${isConnected ? 'is-connected' : ''}`}
                >
                  <span
                    className={`ae-pin-anchor ${isSelected || isConnected ? 'is-lit' : ''}`}
                    data-pin-id={tool.id}
                    aria-hidden="true"
                  />
                  <span className="ae-intel-downlight" aria-hidden="true" />

                  <div className="ae-intel-box-head">
                    <span className="ae-intel-tab">{meta.dossierTab}</span>
                    <span className="ae-screw-dot" aria-hidden="true" />
                  </div>

                  <div className="ae-intel-showcase-row">
                    <span className="ae-intel-emblem-well">
                      <ToolEmblemIcon icon={tool.icon} className="ae-intel-emblem-svg" />
                    </span>
                    <div className="ae-intel-copy">
                      <span className="ae-intel-annotation">{meta.annotation}</span>
                      <h4 className="ae-intel-name">{tool.name}</h4>
                    </div>
                  </div>

                  <p className="ae-intel-desc">{meta.bodyCopy}</p>

                  <div className="ae-intel-foot">
                    <span className="ae-intel-foot-label">
                      {tool.relatedProjectIds?.length
                        ? `${tool.relatedProjectIds.length} LINKED PORTFOLIO SYSTEM${tool.relatedProjectIds.length > 1 ? 'S' : ''}`
                        : 'ENGINEERING WORKFLOW RECORD'}
                    </span>
                    <span className="ae-intel-foot-action">INSPECT EVIDENCE -&gt;</span>
                  </div>
                </button>
              </div>
            );
          })}
        </div>

        {/* Lower Classified Workflow Records Strip (Explicitly Labeled Concepts, Not Products) */}
        <div className="ae-classified-strip">
          <div className="ae-classified-strip-head">
            <span className="ae-classified-pin-icon" aria-hidden="true" />
            <span>CLASSIFIED WORKFLOW RECORDS // ARCHITECTURAL CAPABILITIES (NON-PRODUCT)</span>
          </div>

          <div className="ae-concept-row">
            {WORKFLOW_CONCEPTS.map((concept) => {
              const isSelected = selectedId === concept.id;
              const isConnected = connectedIds.has(concept.id);

              return (
                <button
                  key={concept.id}
                  type="button"
                  onClick={() => onSelectItem?.(concept, 'concept')}
                  onMouseEnter={() => onHoverId?.(concept.id)}
                  onMouseLeave={() => onHoverId?.(null)}
                  onFocus={() => onHoverId?.(concept.id)}
                  onBlur={() => onHoverId?.(null)}
                  aria-pressed={isSelected}
                  className={`ae-concept-slip ${isSelected ? 'is-selected' : ''} ${isConnected ? 'is-connected' : ''}`}
                >
                  <span
                    className={`ae-pin-anchor ae-pin-anchor--slip ${isSelected || isConnected ? 'is-lit' : ''}`}
                    data-pin-id={concept.id}
                    aria-hidden="true"
                  />
                  <div className="ae-slip-top">
                    <span className="ae-slip-num">{concept.num}</span>
                    <span className="ae-slip-type">WORKFLOW CONCEPT</span>
                  </div>
                  <h5 className="ae-slip-title">{concept.name}</h5>
                  <p className="ae-slip-summary">{concept.summary}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </motion.section>
  );
}
