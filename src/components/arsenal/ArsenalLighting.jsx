import React from 'react';

/**
 * ArsenalLighting — Practical overhead tungsten gallery lamps & directional spill cones
 * tailored per architectural display bay.
 */
export default function ArsenalLighting({ variant = 'dual' }) {
  return (
    <div className={`ae-lighting ae-lighting--${variant}`} aria-hidden="true">
      {variant === 'center' ? (
        <div className="ae-fixture ae-fixture--center">
          <span className="ae-fixture-stem" />
          <span className="ae-fixture-hood" />
          <span className="ae-fixture-bulb" />
          <span className="ae-cone ae-cone--center" />
        </div>
      ) : (
        <>
          <div className="ae-fixture ae-fixture--left">
            <span className="ae-fixture-stem" />
            <span className="ae-fixture-hood" />
            <span className="ae-fixture-bulb" />
            <span className="ae-cone ae-cone--left" />
          </div>
          <div className="ae-fixture ae-fixture--right">
            <span className="ae-fixture-stem" />
            <span className="ae-fixture-hood" />
            <span className="ae-fixture-bulb" />
            <span className="ae-cone ae-cone--right" />
          </div>
        </>
      )}
    </div>
  );
}
