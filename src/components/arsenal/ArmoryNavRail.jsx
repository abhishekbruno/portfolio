import React from 'react';
import { ARMORY_BAYS } from './arsenalTools';

/**
 * ArmoryNavRail — Slim sticky navigation index strip with active crimson progress indicator.
 * Guides natural vertical scrolling across all Armory bays without filtering content out of DOM.
 */
export default function ArmoryNavRail({
  activeBay = 'entrance',
  onJumpToBay,
}) {
  return (
    <nav className="ae-nav-rail" aria-label="Continental Engineering Armory section navigation">
      <div className="ae-nav-rail-inner">
        <div className="ae-nav-strip">
          {ARMORY_BAYS.map((bay) => {
            const isActive = activeBay === bay.id;
            return (
              <button
                key={bay.id}
                type="button"
                onClick={() => onJumpToBay?.(bay)}
                aria-current={isActive ? 'true' : undefined}
                className={`ae-nav-pill ${isActive ? 'is-active' : ''}`}
              >
                <span className="ae-nav-num">{bay.num}</span>
                <span className="ae-nav-label">{bay.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
