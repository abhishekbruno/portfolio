import React from 'react';
import { ToolEmblemIcon } from './ArsenalIcons';

/**
 * InstrumentMount — Physical armory mounting hardware with distinct silhouettes per exhibit.
 * Avoids uniform dashboard rectangles or empty giant cards; pairs contact shadows,
 * machined fasteners, brass pins for evidence threads, and readable ivory-on-brass nameplates.
 */
export default function InstrumentMount({
  tool,
  mountStyle = 'rack-plaque', // 'angled-plate' | 'circular-rosette' | 'octagonal-recess' | 'wide-bracket' | 'precision-block' | 'rack-plaque' | 'vault-compartment' | 'studio-secondary'
  hardwareStyle = '', // 'cast-collar' | 'bolted-channel' | 'clamped-rail'
  selected = false,
  connected = false,
  onSelect,
  onHover,
  showEliteNote = false,
  hideThreadPin = false,
  className = '',
}) {
  const label = showEliteNote && tool.eliteLabel ? tool.eliteLabel : tool.classification;

  return (
    <button
      type="button"
      onClick={() => onSelect?.(tool, 'tool')}
      onMouseEnter={() => onHover?.(tool.id)}
      onMouseLeave={() => onHover?.(null)}
      onFocus={() => onHover?.(tool.id)}
      onBlur={() => onHover?.(null)}
      aria-pressed={selected}
      aria-label={`Inspect ${tool.name} — ${label}`}
      className={[
        'ae-mount',
        `ae-mount--${mountStyle}`,
        hardwareStyle ? `ae-hw--${hardwareStyle}` : '',
        selected ? 'is-selected' : '',
        connected ? 'is-connected' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span className="ae-mount-shadow" aria-hidden="true" />

      {!hideThreadPin && (
        <span
          className={`ae-pin-anchor ${selected || connected ? 'is-lit' : ''}`}
          data-pin-id={tool.id}
          aria-hidden="true"
        />
      )}

      <span className="ae-mount-body">
        <span className="ae-mount-focus-strip" aria-hidden="true" />

        {/* Corner machined hex/slotted rivets */}
        <span className="ae-bolt ae-bolt--tl" aria-hidden="true" />
        <span className="ae-bolt ae-bolt--tr" aria-hidden="true" />
        <span className="ae-bolt ae-bolt--bl" aria-hidden="true" />
        <span className="ae-bolt ae-bolt--br" aria-hidden="true" />

        {/* Architectural emblem cradle */}
        <span className="ae-emblem-cradle">
          {mountStyle === 'octagonal-recess' && (
            <>
              <span className="ae-claw ae-claw--tl" aria-hidden="true" />
              <span className="ae-claw ae-claw--tr" aria-hidden="true" />
              <span className="ae-claw ae-claw--bl" aria-hidden="true" />
              <span className="ae-claw ae-claw--br" aria-hidden="true" />
            </>
          )}
          <ToolEmblemIcon icon={tool.icon} className="ae-emblem-svg" />
        </span>

        {/* Engraved Antique-Brass Nameplate + Concise Statement */}
        <span className="ae-nameplate">
          <span className="ae-nameplate-title">{tool.shortName || tool.name}</span>
          <span className="ae-nameplate-cat">{label}</span>
          {showEliteNote && tool.eliteNote && (
            <span className="ae-nameplate-usage">{tool.eliteNote}</span>
          )}
        </span>
      </span>
    </button>
  );
}
