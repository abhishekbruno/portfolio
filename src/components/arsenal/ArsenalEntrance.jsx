import React from 'react';
import { ArrowDown, Shield } from 'lucide-react';

/**
 * ArsenalEntrance — Unboxed architectural room threshold set cleanly onto the
 * continuous dark walnut & blackened-steel wall. Leads directly into the raised
 * Continental wall lettering and five individually mounted metal exhibits without
 * any boxed preview card or empty black gap.
 */
export default function ArsenalEntrance({
  onEnterArmory,
  onViewDisciplines,
}) {
  return (
    <header
      className="ae-entrance"
      aria-labelledby="ae-entrance-heading"
    >
      <div className="ae-grid-12 ae-entrance-row">
        {/* Columns 1-7: Architectural Intro Mounted Directly Against Walnut Paneling */}
        <div className="col-span-12 lg:col-span-7 ae-entrance-copy">
          <div className="ae-eyebrow">
            <span className="ae-eyebrow-mark" aria-hidden="true" />
            <span>THE CONTINENTAL // ENGINEERING DIVISION</span>
          </div>

          <h2 id="ae-entrance-heading" className="ae-entrance-title">
            BUILT FOR <span className="ae-display-crimson">PRECISION EXECUTION</span>
          </h2>

          <p className="ae-featured-statement">
            <em>Every system is built with the right instruments.</em>
          </p>

          <p className="ae-supporting-copy">
            A personal collection of development environments, engineering platforms,
            automation systems, and technical disciplines used to bring ambitious projects
            into working reality.
          </p>
        </div>

        {/* Columns 8-12: Direct Navigation Actions Aligned with the Architectural Wall */}
        <div className="col-span-12 lg:col-span-5 ae-entrance-controls">
          <div className="ae-entrance-actions">
            <button
              type="button"
              onClick={onEnterArmory}
              className="ae-btn-primary"
            >
              <span>ENTER THE ARMORY</span>
              <ArrowDown className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onViewDisciplines}
              className="ae-btn-secondary"
            >
              <Shield className="w-4 h-4 text-[#c41e37]" aria-hidden="true" />
              <span>VIEW MY DISCIPLINES</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
