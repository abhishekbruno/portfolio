import React from 'react';
import { motion, useTransform } from 'framer-motion';
import { clampScrollRange } from './scrollRange';
import { CHRONICLE_META } from '../../assets/forge/chronicle/chronicleMeta';

import n01Body from '../../assets/forge/chronicle/01/body.webp';
import n01Ornament from '../../assets/forge/chronicle/01/ornament.webp';
import n01Highlights from '../../assets/forge/chronicle/01/highlights.webp';

import n02Body from '../../assets/forge/chronicle/02/body.webp';
import n02Engraving from '../../assets/forge/chronicle/02/engraving.webp';
import n02Highlights from '../../assets/forge/chronicle/02/highlights.webp';

import n03Body from '../../assets/forge/chronicle/03/body.webp';
import n03GearUpper from '../../assets/forge/chronicle/03/gear_upper.webp';
import n03GearLower from '../../assets/forge/chronicle/03/gear_lower.webp';
import n03GearPinion from '../../assets/forge/chronicle/03/gear_pinion.webp';
import n03Foreground from '../../assets/forge/chronicle/03/foreground.webp';
import n03Highlights from '../../assets/forge/chronicle/03/highlights.webp';

import n04Body from '../../assets/forge/chronicle/04/body.webp';
import n04Calibration from '../../assets/forge/chronicle/04/calibration.webp';
import n04Illumination from '../../assets/forge/chronicle/04/illumination.webp';

const CHRONICLE_LAYERS = {
  '01': { body: n01Body, ornament: n01Ornament, highlights: n01Highlights },
  '02': { body: n02Body, engraving: n02Engraving, highlights: n02Highlights },
  '03': {
    body: n03Body,
    gearUpper: n03GearUpper,
    gearLower: n03GearLower,
    gearPinion: n03GearPinion,
    foreground: n03Foreground,
    highlights: n03Highlights,
  },
  '04': { body: n04Body, calibration: n04Calibration, illumination: n04Illumination },
};

/**
 * ChronicleNumeral — "THE CONTINENTAL CHRONICLE"
 * Sculpted metallic layered 2.5D chapter artifacts (01 The Inquisitor, 02 The Architect,
 * 03 The Mechanist, 04 The Arbiter) driven by the shared master scroll timeline with
 * zero additional WebGL contexts and full reduced-motion accessibility.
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
  reducedMotion = false,
}) {
  const key = CHRONICLE_LAYERS[num] ? num : '01';
  const assets = CHRONICLE_LAYERS[key];

  const hasInlineExit = !exitProgress && typeof exitStart === 'number' && typeof exitEnd === 'number';
  const rawRange = hasInlineExit ? [entryStart, entryEnd, exitStart, exitEnd] : [entryStart, entryEnd];

  const [yIn, yOut] = clampScrollRange(rawRange, hasInlineExit ? [22, 0, 0, -10] : [22, 0]);
  const [scaleIn, scaleOut] = clampScrollRange(rawRange, hasInlineExit ? [0.93, 1, 1, 0.96] : [0.93, 1]);
  const [opIn, opOut] = clampScrollRange(rawRange, hasInlineExit ? [0.14, 1, 1, 0.28] : [0.14, 1]);
  const [rimIn, rimOut] = clampScrollRange(rawRange, hasInlineExit ? [0.12, 0.98, 0.98, 0.24] : [0.12, 0.98]);

  const y = useTransform(progress, yIn, yOut);
  const scale = useTransform(progress, scaleIn, scaleOut);
  const rootOpacity = useTransform(progress, opIn, opOut);
  const crimsonOpacity = useTransform(progress, rimIn, rimOut);

  const [ringIn, ringOut] = clampScrollRange([entryStart, entryEnd], [0, 1]);
  const [detailIn, detailOut] = clampScrollRange(
    [entryStart + (entryEnd - entryStart) * 0.22, entryEnd],
    [0.18, 1]
  );
  const [calIn, calOut] = clampScrollRange([entryStart, entryEnd], [-24, 0]);
  const [ruleIn, ruleOut] = clampScrollRange([entryStart, entryEnd], [0.16, 1]);

  const ringProgress = useTransform(progress, ringIn, ringOut);
  const detailReveal = useTransform(progress, detailIn, detailOut);
  const calibrationAngle = useTransform(progress, calIn, calOut);
  const ruleScaleX = useTransform(progress, ruleIn, ruleOut);

  // Scroll-scrubbed metallic light sweep across the numeral face
  const sweepMid = (entryStart + entryEnd) * 0.52;
  const [sweepXIn, sweepXOut] = clampScrollRange([entryStart, entryEnd], [-85, 125]);
  const [sweepOpIn, sweepOpOut] = clampScrollRange([entryStart, sweepMid, entryEnd], [0, 0.85, 0]);
  const scrollSweepX = useTransform(progress, sweepXIn, sweepXOut.map((v) => `${v}%`));
  const scrollSweepOpacity = useTransform(progress, sweepOpIn, sweepOpOut);

  // Optional separate exit track (Chamber 01 viewport entry vs pinned exit)
  const hasSeparateExit = Boolean(exitProgress) && typeof exitStart === 'number' && typeof exitEnd === 'number';
  const [exOpIn, exOpOut] = clampScrollRange(
    hasSeparateExit ? [exitStart, exitEnd] : [0, 1],
    hasSeparateExit ? [1, 0.26] : [1, 1]
  );
  const [exXIn, exXOut] = clampScrollRange(
    hasSeparateExit ? [exitStart, exitEnd] : [0, 1],
    hasSeparateExit ? [0, -14] : [0, 0]
  );
  const exitOpacity = useTransform(exitProgress || progress, exOpIn, exOpOut);
  const exitX = useTransform(exitProgress || progress, exXIn, exXOut);

  const showAmbient = isActive && !reducedMotion;
  const maskUrl = key === '03' ? assets.foreground : assets.body;
  const sweepMaskStyle = {
    WebkitMaskImage: `url(${maskUrl})`,
    maskImage: `url(${maskUrl})`,
    WebkitMaskSize: '100% 100%',
    maskSize: '100% 100%',
    WebkitMaskRepeat: 'no-repeat',
    maskRepeat: 'no-repeat',
  };

  return (
    <motion.div
      style={animate && hasSeparateExit ? { x: exitX, opacity: exitOpacity } : undefined}
      className="shrink-0"
    >
      <motion.div
        style={animate ? { y, scale, opacity: rootOpacity } : undefined}
        className={`op-chronicle-wrap ${isActive ? 'is-active' : ''} op-chronicle--${key}`}
        aria-hidden="true"
      >
        {showAmbient && (
          <div className="op-chronicle-dust" aria-hidden="true">
            <span className="op-dust-mote op-dust-mote--1" />
            <span className="op-dust-mote op-dust-mote--2" />
            <span className="op-dust-mote op-dust-mote--3" />
          </div>
        )}

        <div className="op-chronicle-stage">
          {/* Thin Continental Crimson Targeting Reticle Behind Numeral */}
          <svg viewBox="0 0 280 210" className="op-chronicle-reticle" fill="none" role="presentation">
            <circle
              cx="140"
              cy="105"
              r="90"
              stroke="rgba(181, 155, 125, 0.14)"
              strokeWidth="0.75"
              strokeDasharray="3 5"
            />
            <motion.circle
              cx="140"
              cy="105"
              r="84"
              stroke="#A9142C"
              strokeWidth="1.05"
              strokeOpacity="0.62"
              style={animate ? { pathLength: ringProgress } : undefined}
            />
            <line x1="140" y1="9" x2="140" y2="21" stroke="#A9142C" strokeOpacity="0.68" strokeWidth="1" />
            <line x1="44" y1="105" x2="54" y2="105" stroke="rgba(181,155,125,0.34)" strokeWidth="0.8" />
            <line x1="226" y1="105" x2="236" y2="105" stroke="rgba(181,155,125,0.34)" strokeWidth="0.8" />
          </svg>

          {/* Base Sculpted Metallic Body (+ Shared Dagger inside '0') */}
          <img
            src={assets.body}
            alt=""
            className="op-chronicle-layer op-chronicle-layer--body"
            decoding="async"
          />

          {/* Chapter 01 — The Inquisitor: Masked Sweep + Crimson Wax Seal Ornament */}
          {key === '01' && (
            <>
              <motion.img
                src={assets.highlights}
                alt=""
                className="op-chronicle-layer op-chronicle-layer--highlights"
                style={animate ? { opacity: crimsonOpacity } : undefined}
                decoding="async"
              />
              <motion.img
                src={assets.ornament}
                alt=""
                className={`op-chronicle-layer op-chronicle-layer--seal ${showAmbient ? 'is-pulsing' : ''}`}
                style={animate ? { opacity: detailReveal } : undefined}
                decoding="async"
              />
            </>
          )}

          {/* Chapter 02 — The Architect: Progressive Gothic Cathedral & Filigree Illumination */}
          {key === '02' && (
            <>
              <motion.img
                src={assets.engraving}
                alt=""
                className={`op-chronicle-layer op-chronicle-layer--engraving ${showAmbient ? 'is-glowing' : ''}`}
                style={animate ? { opacity: detailReveal } : undefined}
                decoding="async"
              />
              <motion.img
                src={assets.highlights}
                alt=""
                className="op-chronicle-layer op-chronicle-layer--highlights"
                style={animate ? { opacity: crimsonOpacity } : undefined}
                decoding="async"
              />
            </>
          )}

          {/* Chapter 03 — The Mechanist: Independently Rotating Brass Gears Behind Occlusion Mask */}
          {key === '03' && (
            <>
              <div className="op-chronicle-gears-bay">
                <div
                  className="op-chronicle-gear-anchor"
                  style={{
                    left: `${CHRONICLE_META.gears03.upper.xPct}%`,
                    top: `${CHRONICLE_META.gears03.upper.yPct}%`,
                    width: `${CHRONICLE_META.gears03.upper.wPct}%`,
                  }}
                >
                  <img
                    src={assets.gearUpper}
                    alt=""
                    className={`op-chronicle-gear op-chronicle-gear--cw ${showAmbient ? 'is-spinning' : ''}`}
                    decoding="async"
                  />
                </div>
                <div
                  className="op-chronicle-gear-anchor"
                  style={{
                    left: `${CHRONICLE_META.gears03.pinion.xPct}%`,
                    top: `${CHRONICLE_META.gears03.pinion.yPct}%`,
                    width: `${CHRONICLE_META.gears03.pinion.wPct}%`,
                  }}
                >
                  <img
                    src={assets.gearPinion}
                    alt=""
                    className={`op-chronicle-gear op-chronicle-gear--fast ${showAmbient ? 'is-spinning' : ''}`}
                    decoding="async"
                  />
                </div>
                <div
                  className="op-chronicle-gear-anchor"
                  style={{
                    left: `${CHRONICLE_META.gears03.lower.xPct}%`,
                    top: `${CHRONICLE_META.gears03.lower.yPct}%`,
                    width: `${CHRONICLE_META.gears03.lower.wPct}%`,
                  }}
                >
                  <img
                    src={assets.gearLower}
                    alt=""
                    className={`op-chronicle-gear op-chronicle-gear--ccw ${showAmbient ? 'is-spinning' : ''}`}
                    decoding="async"
                  />
                </div>
              </div>
              <img
                src={assets.foreground}
                alt=""
                className="op-chronicle-layer op-chronicle-layer--foreground"
                decoding="async"
              />
              <motion.img
                src={assets.highlights}
                alt=""
                className="op-chronicle-layer op-chronicle-layer--highlights"
                style={animate ? { opacity: crimsonOpacity } : undefined}
                decoding="async"
              />
            </>
          )}

          {/* Chapter 04 — The Arbiter: Aligning Calibration Mechanism & Verification Pulse */}
          {key === '04' && (
            <>
              <div
                className="op-chronicle-gear-anchor"
                style={{
                  left: `${CHRONICLE_META.calibration04.xPct}%`,
                  top: `${CHRONICLE_META.calibration04.yPct}%`,
                  width: `${CHRONICLE_META.calibration04.wPct}%`,
                }}
              >
                <motion.img
                  src={assets.calibration}
                  alt=""
                  className={`op-chronicle-calibration ${showAmbient ? 'is-settled' : ''}`}
                  style={animate ? { rotate: calibrationAngle, opacity: detailReveal } : undefined}
                  decoding="async"
                />
              </div>
              <motion.img
                src={assets.illumination}
                alt=""
                className={`op-chronicle-layer op-chronicle-layer--illumination ${showAmbient ? 'is-verifying' : ''}`}
                style={animate ? { opacity: crimsonOpacity } : undefined}
                decoding="async"
              />
            </>
          )}

          {/* Masked Reversible Metallic Reflection Sweep + Restrained Ambient Glint */}
          <div className="op-chronicle-sweep-mask" style={sweepMaskStyle}>
            {animate && (
              <motion.div
                className="op-chronicle-scroll-glint"
                style={{ x: scrollSweepX, opacity: scrollSweepOpacity }}
              />
            )}
            {showAmbient && <div className="op-chronicle-ambient-glint" />}
          </div>
        </div>

        {/* Clean Minimal Baseline Diamond Accent */}
        <div className="op-chronicle-baseline">
          <motion.span
            className="op-chronicle-baseline-rule"
            style={animate ? { scaleX: ruleScaleX } : undefined}
          />
          <motion.span
            className="op-chronicle-baseline-diamond"
            style={animate ? { opacity: crimsonOpacity } : undefined}
          />
          <motion.span
            className="op-chronicle-baseline-rule"
            style={animate ? { scaleX: ruleScaleX } : undefined}
          />
        </div>
      </motion.div>
    </motion.div>
  );
}
