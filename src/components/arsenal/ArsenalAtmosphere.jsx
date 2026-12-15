import React from 'react';

/**
 * ArsenalAtmosphere — Continuous dark architectural room envelope for The Continental Engineering Armory.
 * Aged black walnut paneling, fine patina texture, restrained crimson environmental accent,
 * and sparse slow-drifting dust motes paused automatically offscreen.
 */
export default function ArsenalAtmosphere() {
  return (
    <div className="ae-atmosphere" aria-hidden="true">
      <div className="ae-walnut-backdrop" />
      <div className="ae-steel-grain" />
      <div className="ae-crimson-wash" />
      <div className="ae-room-vignette" />
      <div className="ae-dust-field">
        <span className="ae-dust ae-dust--1" />
        <span className="ae-dust ae-dust--2" />
        <span className="ae-dust ae-dust--3" />
        <span className="ae-dust ae-dust--4" />
        <span className="ae-dust ae-dust--5" />
      </div>
    </div>
  );
}
