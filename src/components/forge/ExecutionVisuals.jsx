import React, { useId } from 'react';
import { motion } from 'framer-motion';

/**
 * Abstract Engineering Blueprint Scene for the "FROM CONCEPT TO EXECUTION" intro.
 * Uses crisp vector orthographics, structural planes, and restrained crimson paths.
 */
export function IntroBlueprintScene({ reducedMotion }) {
  const uid = useId().replace(/:/g, '');

  return (
    <div className="op-intro-blueprint" aria-hidden="true">
      <svg
        viewBox="0 0 640 420"
        className="w-full h-auto block"
        fill="none"
        role="presentation"
      >
        <defs>
          <radialGradient id={`introGlow-${uid}`} cx="62%" cy="46%" r="54%">
            <stop offset="0%" stopColor="#9F1027" stopOpacity="0.16" />
            <stop offset="55%" stopColor="#490917" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#050608" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`silverStroke-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#D9DEE5" stopOpacity="0.52" />
            <stop offset="50%" stopColor="#788898" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#788898" stopOpacity="0.06" />
          </linearGradient>
          <linearGradient id={`crimsonSignal-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#C41E37" stopOpacity="0.25" />
            <stop offset="55%" stopColor="#DF2238" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#9F1027" stopOpacity="0.35" />
          </linearGradient>
        </defs>

        {/* Ambient surface tone */}
        <rect x="0" y="0" width="640" height="420" fill={`url(#introGlow-${uid})`} />

        {/* Orthogonal technical blueprint datum lines */}
        <g stroke="rgba(120, 136, 152, 0.14)" strokeWidth="0.8">
          <line x1="24" y1="74" x2="616" y2="74" />
          <line x1="24" y1="210" x2="616" y2="210" strokeDasharray="4 6" />
          <line x1="24" y1="346" x2="616" y2="346" />
          <line x1="160" y1="22" x2="160" y2="398" strokeDasharray="3 6" />
          <line x1="360" y1="22" x2="360" y2="398" />
          <line x1="540" y1="22" x2="540" y2="398" strokeDasharray="3 6" />
        </g>

        {/* Subtle isometric system layers */}
        <g stroke={`url(#silverStroke-${uid})`} strokeWidth="1.2">
          {/* Layer 1: Constraint boundary plane */}
          <polygon points="320,62 504,132 320,202 136,132" fill="rgba(16, 19, 25, 0.48)" />
          {/* Layer 2: Protocol architecture core plane */}
          <polygon points="320,128 504,198 320,268 136,198" fill="rgba(16, 19, 25, 0.72)" stroke="#788898" strokeOpacity="0.45" />
          {/* Layer 3: Execution runtime plane */}
          <polygon points="320,196 504,266 320,336 136,266" fill="rgba(10, 12, 17, 0.85)" />

          {/* Vertical structural tie pillars */}
          <line x1="320" y1="62" x2="320" y2="336" strokeDasharray="3 4" />
          <line x1="136" y1="132" x2="136" y2="266" />
          <line x1="504" y1="132" x2="504" y2="266" />
        </g>

        {/* Active crimson signal path descending & looping across planes */}
        <motion.path
          d="M 188 132 L 320 182 L 444 198 L 320 250 L 210 266 L 320 318"
          stroke={`url(#crimsonSignal-${uid})`}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: false, amount: 0.25 }}
          transition={{ duration: 1.25, ease: [0.16, 1, 0.3, 1] }}
        />
        {!reducedMotion && (
          <path
            d="M 188 132 L 320 182 L 444 198 L 320 250 L 210 266 L 320 318"
            stroke="#F26375"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="op-svg-current-flow op-svg-current-flow--intro"
          />
        )}

        {/* Nodes along structural vertices */}
        {[
          [188, 132, '#B5BAC4'],
          [320, 182, '#C41E37'],
          [444, 198, '#D9DEE5'],
          [320, 250, '#C41E37'],
          [320, 318, '#DF2238']
        ].map(([cx, cy, fill], idx) => (
          <g key={idx}>
            <circle cx={cx} cy={cy} r="7" fill="rgba(196, 30, 55, 0.12)" stroke="rgba(217, 222, 229, 0.25)" strokeWidth="0.8" />
            <circle cx={cx} cy={cy} r="3" fill={fill} />
          </g>
        ))}

        {/* Blueprint technical annotations */}
        <g fontFamily="IBM Plex Mono, monospace" fontSize="9.5" letterSpacing="1.6" fill="#788898">
          <text x="24" y="64">DATUM // SPEC-00</text>
          <text x="616" y="64" textAnchor="end" fill="#94a3b8">ISOMETRIC LAYERED STACK</text>
          <text x="24" y="198">P01 // CONSTRAINTS</text>
          <text x="456" y="214" fill="#cbd5e1">P02 // PROTOCOLS</text>
          <text x="24" y="338">P03 // HARNESS</text>
          <text x="616" y="338" textAnchor="end" fill="#df2238">P04 // LOOP VALIDATION</text>
        </g>
      </svg>
    </div>
  );
}
