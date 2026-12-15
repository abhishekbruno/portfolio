import React from 'react';
import { SkillEmblemInsignia } from './ArsenalIcons';

/**
 * SkillPlaque — Block 07: Substantial brushed black-steel qualification plaque (140-175px tall)
 * with antique-silver engraved insignia, brass perimeter trim, visible corner screws,
 * directional contact shadow, and subtle structural construction variations across plates.
 */
export default function SkillPlaque({
  skill,
  selected = false,
  connected = false,
  onSelect,
  onHover,
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect?.(skill, 'skill')}
      onMouseEnter={() => onHover?.(skill.id)}
      onMouseLeave={() => onHover?.(null)}
      onFocus={() => onHover?.(skill.id)}
      onBlur={() => onHover?.(null)}
      aria-pressed={selected}
      aria-label={`Inspect qualification ${skill.name}: ${skill.summary}`}
      className={[
        'ae-skill-plaque',
        `ae-skill-plaque--${skill.plaqueVariant || 'chamfered'}`,
        selected ? 'is-selected' : '',
        connected ? 'is-connected' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span className="ae-skill-shadow" aria-hidden="true" />

      <span className="ae-skill-plate-body">
        <span className="ae-bolt ae-bolt--tl" aria-hidden="true" />
        <span className="ae-bolt ae-bolt--tr" aria-hidden="true" />
        <span className="ae-bolt ae-bolt--bl" aria-hidden="true" />
        <span className="ae-bolt ae-bolt--br" aria-hidden="true" />

        <div className="ae-skill-left-medallion">
          <span className="ae-skill-num">{skill.num}</span>
          <span className="ae-skill-sigil-ring">
            <SkillEmblemInsignia icon={skill.icon} className="ae-skill-sigil-svg" />
          </span>
        </div>

        <div className="ae-skill-right-content">
          <div className="ae-skill-top-row">
            <h4 className="ae-skill-title">{skill.name}</h4>
            <span className="ae-skill-tag">{skill.tag}</span>
          </div>
          <p className="ae-skill-summary">{skill.summary}</p>
        </div>
      </span>
    </button>
  );
}
