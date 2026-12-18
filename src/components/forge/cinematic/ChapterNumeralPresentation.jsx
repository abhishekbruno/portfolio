import React from 'react';
import { motion, useTransform } from 'framer-motion';
import { clampScrollRange } from '../scrollRange';
import numeral01 from '../../../assets/forge/craft-numerals/01.webp';
import numeral02 from '../../../assets/forge/craft-numerals/02.webp';
import numeral03 from '../../../assets/forge/craft-numerals/03.webp';
import numeral04 from '../../../assets/forge/craft-numerals/04.webp';

const NUMERAL_ASSETS = {
  '01': { src: numeral01, alt: 'Chamber 01 forged titanium numeral', ratio: '394 / 223' },
  '02': { src: numeral02, alt: 'Chamber 02 forged titanium numeral', ratio: '431 / 223' },
  '03': { src: numeral03, alt: 'Chamber 03 forged titanium numeral', ratio: '429 / 274' },
  '04': { src: numeral04, alt: 'Chamber 04 forged titanium numeral', ratio: '442 / 275' },
};

/**
 * Integrated solid forged-titanium numeral lockup element.
 * Scroll-scrubbed horizontal entry (10% - 40% of chamber span),
 * masked metallic light sweep, and reversible horizontal exit.
 */
export default function ChapterNumeralPresentation({
  num = '01',
  entryProgress,
  entryStart = 0.0,
  entryEnd = 0.9,
  exitProgress,
  exitStart = 0.85,
  exitEnd = 0.98,
  hasExit = false,
  animate = true,
  reducedMotion = false,
  sizeVariant = 'standard',
}) {
  const asset = NUMERAL_ASSETS[num] || NUMERAL_ASSETS['01'];
  const span = Math.max(0.01, entryEnd - entryStart);
  const tStart = entryStart + span * 0.08;
  const tMid = entryStart + span * 0.24;
  const tEnd = entryStart + span * 0.42;

  const enterOpacity = useTransform(entryProgress, ...clampScrollRange([tStart, tEnd], [0.06, 1]));
  const enterX = useTransform(entryProgress, ...clampScrollRange([tStart, tEnd], [34, 0]));
  const enterScale = useTransform(entryProgress, ...clampScrollRange([tStart, tEnd], [0.94, 1]));

  const exitOpacity = useTransform(
    exitProgress,
    ...clampScrollRange(
      hasExit ? [exitStart, exitEnd] : [0.998, 0.999],
      hasExit ? [1, 0.14] : [1, 1]
    )
  );
  const exitX = useTransform(
    exitProgress,
    ...clampScrollRange(
      hasExit ? [exitStart, exitEnd] : [0.998, 0.999],
      hasExit ? [0, -48] : [0, 0]
    )
  );

  // Masked diagonal metallic reflection sweep (purely numeric output -> % string)
  const sweepPosNum = useTransform(
    entryProgress,
    ...clampScrollRange([tMid, entryStart + span * 0.82], [-80, 145])
  );
  const sweepLeftPct = useTransform(sweepPosNum, (v) => `${v.toFixed(1)}%`);
  const sweepOpacity = useTransform(
    entryProgress,
    ...clampScrollRange(
      [tMid, tEnd, entryStart + span * 0.72, entryEnd],
      [0, 0.46, 0.34, 0.1]
    )
  );

  const composedOpacity = useTransform([enterOpacity, exitOpacity], ([e, ex]) => e * ex);
  const composedX = useTransform([enterX, exitX], ([e, ex]) => e + ex);

  if (!animate || reducedMotion) {
    return (
      <div
        className={`cc-numeral-wrap cc-numeral-wrap--${sizeVariant}`}
        data-chapter-numeral={num}
        aria-hidden="true"
      >
        <div className="cc-numeral-frame" style={{ aspectRatio: asset.ratio }}>
          <img
            src={asset.src}
            alt=""
            className="cc-numeral-img"
            loading="eager"
            decoding="async"
          />
        </div>
      </div>
    );
  }

  return (
    <motion.div
      className={`cc-numeral-wrap cc-numeral-wrap--${sizeVariant}`}
      data-chapter-numeral={num}
      aria-hidden="true"
      style={{
        opacity: composedOpacity,
        x: composedX,
        scale: enterScale,
      }}
    >
      <div className="cc-numeral-frame" style={{ aspectRatio: asset.ratio }}>
        <img
          src={asset.src}
          alt=""
          className="cc-numeral-img"
          loading="eager"
          decoding="async"
        />
        <motion.div
          className="cc-numeral-sheen"
          style={{
            maskImage: `url(${asset.src})`,
            WebkitMaskImage: `url(${asset.src})`,
            opacity: sweepOpacity,
          }}
        >
          <motion.div
            className="cc-numeral-sheen-beam"
            style={{ left: sweepLeftPct }}
          />
        </motion.div>
      </div>
    </motion.div>
  );
}
