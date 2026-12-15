import React, { useId } from 'react';
import { motion, useTransform } from 'framer-motion';
import { clampScrollRange } from './scrollRange';

// Shared monumental '0' (left half, x: 24..128, y: 34..178) with hollow center for dagger
const PATH_ZERO =
  'M 76 34 C 107 34 128 62 128 106 C 128 150 107 178 76 178 C 45 178 24 150 24 106 C 24 62 45 34 76 34 Z ' +
  'M 76 54 C 59 54 50 75 50 106 C 50 137 59 158 76 158 C 93 158 102 137 102 106 C 102 75 93 54 76 54 Z';

const DIGIT_SPECS = {
  '01': {
    rightPath:
      'M 188 36 L 204 36 L 204 158 L 228 164 L 228 176 L 154 176 L 154 164 L 178 158 L 178 60 L 156 68 L 152 56 L 188 36 Z',
    filigree: [
      'M 184 82 C 194 94 198 112 184 126 C 176 134 192 146 198 136',
      'M 164 170 C 178 162 204 162 218 170',
      'M 182 54 C 192 48 198 58 190 66'
    ]
  },
  '02': {
    rightPath:
      'M 148 70 C 148 46 168 34 194 34 C 222 34 240 50 240 74 C 240 96 226 112 198 132 L 174 150 L 174 154 L 222 154 L 230 140 L 242 142 L 236 176 L 146 176 L 146 162 L 184 126 C 206 106 214 92 214 74 C 214 58 204 50 190 50 C 176 50 168 58 166 74 L 148 70 Z',
    filigree: [
      'M 164 52 C 180 40 212 42 224 62 C 232 74 220 90 208 84',
      'M 158 168 C 178 158 206 158 228 168',
      'M 192 118 C 204 108 216 112 208 124'
    ]
  },
  '03': {
    rightPath:
      'M 150 64 C 154 44 172 34 194 34 C 220 34 236 48 236 68 C 236 84 226 96 208 102 C 228 106 242 120 242 140 C 242 164 220 178 192 178 C 166 178 148 166 144 148 L 164 142 C 168 154 178 162 192 162 C 206 162 216 152 216 138 C 216 120 202 112 180 112 L 174 112 L 174 96 L 182 96 C 200 96 212 86 212 72 C 212 58 202 50 190 50 C 178 50 170 56 168 68 L 150 64 Z',
    filigree: [
      'M 176 46 C 194 40 218 48 222 68',
      'M 184 104 C 204 102 222 116 226 138 C 228 152 214 166 196 168',
      'M 164 156 C 174 168 194 172 212 164'
    ]
  },
  '04': {
    rightPath:
      'M 204 36 L 224 36 L 224 128 L 244 128 L 244 144 L 224 144 L 224 160 L 240 165 L 240 176 L 182 176 L 182 165 L 198 160 L 198 144 L 140 144 L 140 128 L 204 36 Z ' +
      'M 198 66 L 160 128 L 198 128 L 198 66 Z',
    filigree: [
      'M 190 88 C 178 104 170 118 162 132',
      'M 208 62 C 216 84 218 108 210 124',
      'M 188 169 C 202 162 220 162 232 169'
    ]
  }
};

const ZERO_FILIGREE = [
  'M 38 78 C 32 96 32 118 38 136 C 44 150 56 164 72 168',
  'M 114 78 C 120 96 120 118 114 136 C 108 150 96 164 80 168',
  'M 42 58 C 54 44 68 42 74 44',
  'M 110 58 C 98 44 84 42 78 44'
];

/**
 * ChronicleNumeral — "THE ASSASSIN'S CHRONICLE"
 * Monumental 2.5D sculpted metallic vector numerals (01, 02, 03, 04) with
 * extruded gunmetal sidewalls, antique silver/bronze body, Gothic filigree,
 * ceremonial dagger inside '0', and reversible scroll-driven light sweep + crimson highlights.
 */
export default function ChronicleNumeral({
  num = '01',
  progress,
  entryStart = 0,
  entryEnd = 0.85,
  exitProgress,
  exitStart,
  exitEnd,
  animate = true,
  isActive = false,
  reducedMotion = false
}) {
  const uid = useId().replace(/:/g, '');
  const spec = DIGIT_SPECS[num] || DIGIT_SPECS['01'];

  const clipId = `chronicle-clip-${uid}`;
  const silverGradId = `chronicle-silver-${uid}`;
  const bevelGradId = `chronicle-bevel-${uid}`;
  const scratchPatId = `chronicle-scratch-${uid}`;
  const sweepGradId = `chronicle-sweep-${uid}`;
  const bladeGradId = `chronicle-blade-${uid}`;

  const hasInlineExit = !exitProgress && typeof exitStart === 'number' && typeof exitEnd === 'number';
  const rawRange = hasInlineExit ? [entryStart, entryEnd, exitStart, exitEnd] : [entryStart, entryEnd];

  const [yIn, yOut] = clampScrollRange(rawRange, hasInlineExit ? [24, 0, 0, -10] : [24, 0]);
  const [scaleIn, scaleOut] = clampScrollRange(rawRange, hasInlineExit ? [0.94, 1, 1, 0.96] : [0.94, 1]);
  const [opIn, opOut] = clampScrollRange(rawRange, hasInlineExit ? [0.16, 1, 1, 0.3] : [0.16, 1]);
  const [rimIn, rimOut] = clampScrollRange(rawRange, hasInlineExit ? [0.14, 0.96, 0.96, 0.24] : [0.14, 0.96]);

  const y = useTransform(progress, yIn, yOut);
  const scale = useTransform(progress, scaleIn, scaleOut);
  const rootOpacity = useTransform(progress, opIn, opOut);
  const crimsonOpacity = useTransform(progress, rimIn, rimOut);

  const [ringIn, ringOut] = clampScrollRange([entryStart, entryEnd], [0, 1]);
  const [ruleIn, ruleOut] = clampScrollRange([entryStart, entryEnd], [0.12, 1]);
  const ringProgress = useTransform(progress, ringIn, ringOut);
  const ruleScaleX = useTransform(progress, ruleIn, ruleOut);

  // Scroll-scrubbed specular sweep gliding across the numeral face on entry (and reverse)
  const sweepMid = (entryStart + entryEnd) * 0.5;
  const [sweepXIn, sweepXOut] = clampScrollRange([entryStart, entryEnd], [-110, 320]);
  const [sweepOpIn, sweepOpOut] = clampScrollRange([entryStart, sweepMid, entryEnd], [0, 0.9, 0]);
  const scrollSweepX = useTransform(progress, sweepXIn, sweepXOut);
  const scrollSweepOpacity = useTransform(progress, sweepOpIn, sweepOpOut);

  // Optional separate exit track (used for Chapter 01 whose entry is viewport-driven)
  const hasSeparateExit = Boolean(exitProgress) && typeof exitStart === 'number' && typeof exitEnd === 'number';
  const [exOpIn, exOpOut] = clampScrollRange(
    hasSeparateExit ? [exitStart, exitEnd] : [0, 1],
    hasSeparateExit ? [1, 0.28] : [1, 1]
  );
  const [exXIn, exXOut] = clampScrollRange(
    hasSeparateExit ? [exitStart, exitEnd] : [0, 1],
    hasSeparateExit ? [0, -14] : [0, 0]
  );
  const exitOpacity = useTransform(exitProgress || progress, exOpIn, exOpOut);
  const exitX = useTransform(exitProgress || progress, exXIn, exXOut);

  const showAmbient = isActive && !reducedMotion;

  return (
    <motion.div
      style={animate && hasSeparateExit ? { x: exitX, opacity: exitOpacity } : undefined}
      className="shrink-0"
    >
      <motion.div
        style={animate ? { y, scale, opacity: rootOpacity } : undefined}
        className={`op-chronicle-wrap ${isActive ? 'is-active' : ''}`}
        aria-hidden="true"
      >
        {showAmbient && (
          <div className="op-chronicle-dust" aria-hidden="true">
            <span className="op-dust-mote op-dust-mote--1" />
            <span className="op-dust-mote op-dust-mote--2" />
            <span className="op-dust-mote op-dust-mote--3" />
            <span className="op-dust-mote op-dust-mote--4" />
            <span className="op-dust-mote op-dust-mote--5" />
          </div>
        )}

        <svg
          viewBox="0 0 280 220"
          className="op-chronicle-svg"
          fill="none"
          role="presentation"
        >
          <defs>
            {/* Antique Silver -> Aged Bronze -> Dark Gunmetal Metallic Body */}
            <linearGradient id={silverGradId} x1="8%" y1="0%" x2="26%" y2="100%">
              <stop offset="0%" stopColor="#E4DDD5" />
              <stop offset="28%" stopColor="#B7AFA8" />
              <stop offset="56%" stopColor="#77675A" />
              <stop offset="82%" stopColor="#31353E" />
              <stop offset="100%" stopColor="#1B1D24" />
            </linearGradient>

            {/* Upper-left Polished Bevel -> Crimson Edge Catch */}
            <linearGradient id={bevelGradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F2ECE5" stopOpacity="0.95" />
              <stop offset="48%" stopColor="#B7AFA8" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#A9142C" stopOpacity="0.85" />
            </linearGradient>

            {/* Ambient & Scroll-Scrubbed Moving Metallic Reflection */}
            <linearGradient id={sweepGradId} x1="0%" y1="0%" x2="100%" y2="22%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="38%" stopColor="#D8D0C7" stopOpacity="0.12" />
              <stop offset="50%" stopColor="#F7F2EC" stopOpacity="0.46" />
              <stop offset="62%" stopColor="#A9142C" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>

            {/* Ceremonial Dagger Blade Gradient */}
            <linearGradient id={bladeGradId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#EAE3DB" />
              <stop offset="48%" stopColor="#9E9790" />
              <stop offset="52%" stopColor="#24272D" />
              <stop offset="100%" stopColor="#6D6762" />
            </linearGradient>

            {/* Fine Brushed-Metal Scratch Pattern */}
            <pattern id={scratchPatId} width="56" height="56" patternUnits="userSpaceOnUse">
              <line x1="2" y1="8" x2="46" y2="12" stroke="#D8D0C7" strokeOpacity="0.10" strokeWidth="0.6" />
              <line x1="10" y1="22" x2="54" y2="18" stroke="#111216" strokeOpacity="0.24" strokeWidth="0.7" />
              <line x1="0" y1="36" x2="42" y2="40" stroke="#D8D0C7" strokeOpacity="0.08" strokeWidth="0.55" />
              <line x1="14" y1="50" x2="56" y2="46" stroke="#111216" strokeOpacity="0.20" strokeWidth="0.65" />
            </pattern>

            {/* Sculpted Vector Clip Path */}
            <clipPath id={clipId} clipRule="evenodd">
              <path d={PATH_ZERO} clipRule="evenodd" />
              <path d={spec.rightPath} clipRule="evenodd" />
            </clipPath>
          </defs>

          {/* 1. Faint Circular Architectural Ring & Cardinal Hairlines */}
          <g>
            <circle
              cx="134"
              cy="104"
              r="94"
              stroke="rgba(183, 175, 168, 0.14)"
              strokeWidth="0.8"
              strokeDasharray="3 5"
            />
            <motion.circle
              cx="134"
              cy="104"
              r="88"
              stroke="#A9142C"
              strokeWidth="1.1"
              strokeOpacity="0.58"
              style={animate ? { pathLength: ringProgress } : undefined}
            />
            <line x1="134" y1="6" x2="134" y2="18" stroke="#A9142C" strokeOpacity="0.6" strokeWidth="1" />
            <line x1="30" y1="104" x2="42" y2="104" stroke="rgba(183,175,168,0.3)" strokeWidth="0.8" />
            <line x1="226" y1="104" x2="238" y2="104" stroke="rgba(183,175,168,0.3)" strokeWidth="0.8" />
          </g>

          {/* 2. Stepped 2.5D Extruded Gunmetal Sidewalls & Deep Cavity Shadow */}
          {[
            [4.2, 7.2, '#0c0d11', 0.92],
            [3.0, 5.2, '#14161c', 0.95],
            [1.8, 3.2, '#1d2028', 0.98],
            [0.9, 1.6, '#262a34', 1]
          ].map(([dx, dy, fill, op], idx) => (
            <g key={idx} transform={`translate(${dx}, ${dy})`} opacity={op}>
              <path d={PATH_ZERO} fill={fill} fillRule="evenodd" />
              <path d={spec.rightPath} fill={fill} fillRule="evenodd" />
            </g>
          ))}

          {/* 3. Sculpted Metallic Body + Clipped Scratches, Gothic Filigree & Moving Reflection */}
          <g clipPath={`url(#${clipId})`}>
            <rect x="0" y="0" width="280" height="200" fill={`url(#${silverGradId})`} />
            <rect x="0" y="0" width="280" height="200" fill={`url(#${scratchPatId})`} />

            {/* Carved Gothic Floral Filigree & Curled Vines */}
            <g strokeLinecap="round" fill="none">
              {[...ZERO_FILIGREE, ...spec.filigree].map((d, idx) => (
                <g key={idx}>
                  <path d={d} stroke="#111216" strokeWidth="3.2" opacity="0.78" />
                  <path d={d} stroke="#D8D0C7" strokeWidth="1.05" opacity="0.62" transform="translate(-0.7, -0.8)" />
                </g>
              ))}
            </g>

            {/* Reversible Scroll-Driven Metallic Specular Sweep */}
            {animate && (
              <motion.rect
                x="0"
                y="0"
                width="115"
                height="210"
                fill={`url(#${sweepGradId})`}
                style={{ x: scrollSweepX, opacity: scrollSweepOpacity }}
              />
            )}

            {/* Subtle Ambient Metallic Sweep when Settled */}
            {showAmbient && (
              <rect
                x="-140"
                y="0"
                width="120"
                height="210"
                fill={`url(#${sweepGradId})`}
                className="op-chronicle-sweep"
              />
            )}
          </g>

          {/* 4. Deeply Beveled Inner/Outer Contours + Restrained Crimson Rim */}
          <g>
            <path
              d={PATH_ZERO}
              fill="none"
              stroke={`url(#${bevelGradId})`}
              strokeWidth="1.6"
              fillRule="evenodd"
            />
            <path
              d={spec.rightPath}
              fill="none"
              stroke={`url(#${bevelGradId})`}
              strokeWidth="1.6"
              fillRule="evenodd"
            />
            <motion.g
              transform="translate(1.2, 1.4)"
              style={animate ? { opacity: crimsonOpacity } : { opacity: 0.8 }}
            >
              <path d={PATH_ZERO} fill="none" stroke="#A9142C" strokeWidth="1.0" fillRule="evenodd" />
              <path d={spec.rightPath} fill="none" stroke="#A9142C" strokeWidth="1.0" fillRule="evenodd" />
            </motion.g>
          </g>

          {/* 5. Slender Ceremonial Dagger Inset Inside the Hollow Center of '0' */}
          <g transform="translate(76, 36)">
            <polygon points="0,0 4.5,6 0,11 -4.5,6" fill="#77675A" stroke="#D8D0C7" strokeWidth="0.65" />
            <rect x="-2.4" y="11" width="4.8" height="22" rx="1" fill="#24272D" stroke="#77675A" strokeWidth="0.65" />
            <line x1="-2.2" y1="16" x2="2.2" y2="18.5" stroke="#111216" strokeWidth="1" />
            <line x1="-2.2" y1="22" x2="2.2" y2="24.5" stroke="#111216" strokeWidth="1" />
            <path
              d="M -14 33 Q 0 38 14 33 L 11 37 Q 0 40 -11 37 Z"
              fill="#B7AFA8"
              stroke="#111216"
              strokeWidth="0.75"
            />
            <circle cx="0" cy="35.5" r="1.8" fill="#A9142C" />
            <polygon
              points="-4,37.5 4,37.5 0,132"
              fill={`url(#${bladeGradId})`}
              stroke="#D8D0C7"
              strokeOpacity="0.65"
              strokeWidth="0.6"
            />
            <line x1="0" y1="40" x2="0" y2="108" stroke="#111216" strokeWidth="1" />
            {showAmbient && (
              <line
                x1="0"
                y1="40"
                x2="0"
                y2="62"
                stroke="#F5F0EA"
                strokeWidth="1.5"
                strokeLinecap="round"
                className="op-dagger-glint"
              />
            )}
          </g>

          {/* 6. Horizontal Metallic Rule & Central Crimson Diamond Beneath Numeral */}
          <g transform="translate(134, 198)">
            <motion.line
              x1="-96"
              y1="0"
              x2="96"
              y2="0"
              stroke="rgba(183, 175, 168, 0.45)"
              strokeWidth="1.1"
              style={animate ? { scaleX: ruleScaleX, transformOrigin: '134px 198px' } : undefined}
            />
            <motion.g style={animate ? { opacity: crimsonOpacity } : { opacity: 0.9 }}>
              <polygon
                points="0,-7.5 7.5,0 0,7.5 -7.5,0"
                fill="#A9142C"
                stroke="#D8D0C7"
                strokeWidth="0.75"
              />
              <polygon points="0,-4.2 3.8,0 0,0 -3.8,0" fill="#DF2238" />
            </motion.g>
          </g>
        </svg>
      </motion.div>
    </motion.div>
  );
}
