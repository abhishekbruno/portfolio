import React from 'react';
import { motion } from 'framer-motion';
import InstrumentMount from './InstrumentMount';
import { DEVELOPMENT_RACKS, getToolById } from './arsenalTools';

/**
 * DevelopmentRack — Block 03 / Bay 02: Three vertical black-steel instrument racks
 * attached to dark walnut wall panels (Cols 1-4 Languages, Cols 5-8 Frameworks, Cols 9-12 Build/Runtime).
 * Continuous vertical structural rails + varied hardware plates replace flat card tiers.
 */
export default function DevelopmentRack({
  reducedMotion = false,
  selectedId = null,
  connectedIds = new Set(),
  onSelectItem,
  onHoverId,
}) {
  return (
    <motion.section
      id="arsenal-bay-development"
      initial={reducedMotion ? false : { opacity: 0.25, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 0.08 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="ae-bay ae-bay-development"
      aria-labelledby="ae-dev-heading"
    >
      <div className="ae-bay-header">
        <div>
          <span className="ae-bay-kicker">BAY 02 // STRUCTURAL INSTRUMENT RACKS</span>
          <h3 id="ae-dev-heading" className="ae-bay-title">
            THE DEVELOPMENT ARMORY
          </h3>
        </div>
        <span className="ae-bay-subtitle">LANGUAGES // FRAMEWORKS // BUILD SYSTEMS</span>
      </div>

      <div className="ae-dev-walnut-backdrop">
        <div className="ae-grid-12 ae-racks-grid">
          {DEVELOPMENT_RACKS.map((rack, rackIndex) => {
            const tools = rack.toolIds.map(getToolById).filter(Boolean);
            return (
              <div
                key={rack.id}
                className={`col-span-12 md:col-span-6 ${rack.columnClass} ae-rack-column ae-rack-column--${rackIndex}`}
              >
                <div className={`ae-rack-housing ae-rack-housing--${rack.hardwareStyle}`}>
                  {/* Top Rack Spotlight & Header Flange */}
                  <div className="ae-rack-spot" aria-hidden="true" />
                  <div className="ae-rack-rails" aria-hidden="true">
                    <span className="ae-rack-stanchion ae-rack-stanchion--left" />
                    <span className="ae-rack-stanchion ae-rack-stanchion--right" />
                  </div>

                  <div className="ae-rack-top-plate">
                    <span className="ae-bolt ae-bolt--tl" aria-hidden="true" />
                    <span className="ae-bolt ae-bolt--tr" aria-hidden="true" />
                    <span className="ae-rack-index">{rack.index}</span>
                    <h4 className="ae-rack-title">{rack.title}</h4>
                    <span className="ae-rack-sub">{rack.subtitle}</span>
                  </div>

                  <div className="ae-rack-stack">
                    {tools.map((tool) => (
                      <InstrumentMount
                        key={tool.id}
                        tool={tool}
                        mountStyle="rack-plaque"
                        hardwareStyle={rack.hardwareStyle}
                        selected={selectedId === tool.id}
                        connected={connectedIds.has(tool.id)}
                        className={tool.id === 'python' ? 'ae-mount--rack-primary' : ''}
                        hideThreadPin
                        onSelect={onSelectItem}
                        onHover={onHoverId}
                      />
                    ))}
                  </div>

                  <div className="ae-rack-base-foot" aria-hidden="true" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
}
