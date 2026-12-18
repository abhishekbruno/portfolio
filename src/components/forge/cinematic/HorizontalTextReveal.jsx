import React from 'react';
import { motion, useTransform } from 'framer-motion';
import { clampScrollRange } from '../scrollRange';

/**
 * Scroll-scrubbed horizontal reveal & exit wrapper for editorial statements,
 * narrative prose, interactive controls, and project spec plaques.
 */
export function HorizontalTextReveal({
  children,
  className = '',
  entryProgress,
  entryStart = 0.0,
  entryEnd = 0.9,
  exitProgress,
  exitStart = 0.85,
  exitEnd = 0.98,
  hasExit = false,
  animate = true,
  reducedMotion = false,
  startFraction = 0.35,
  endFraction = 0.70,
  enterOffset = 28,
  exitOffset = -38,
}) {
  const span = Math.max(0.01, entryEnd - entryStart);
  const wStart = entryStart + span * startFraction;
  const wEnd = entryStart + span * endFraction;

  const inOpacity = useTransform(entryProgress, ...clampScrollRange([wStart, wEnd], [0, 1]));
  const inX = useTransform(entryProgress, ...clampScrollRange([wStart, wEnd], [enterOffset, 0]));

  const outOpacity = useTransform(
    exitProgress,
    ...clampScrollRange(hasExit ? [exitStart, exitEnd] : [0.998, 0.999], hasExit ? [1, 0] : [1, 1])
  );
  const outX = useTransform(
    exitProgress,
    ...clampScrollRange(
      hasExit ? [exitStart, exitEnd] : [0.998, 0.999],
      hasExit ? [0, exitOffset] : [0, 0]
    )
  );

  const opacity = useTransform([inOpacity, outOpacity], ([i, o]) => i * o);
  const x = useTransform([inX, outX], ([i, o]) => i + o);

  if (!animate || reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div className={className} style={{ opacity, x }}>
      {children}
    </motion.div>
  );
}

/**
 * Unboxed Continental editorial quotation & body narrative block.
 * Replaces rectangular dashboard boxes with restrained rule accents and crisp typography.
 */
export function EditorialStatement({
  quote,
  body,
  className = '',
}) {
  return (
    <div className={`cc-editorial-block ${className}`}>
      <span className="cc-editorial-rule" aria-hidden="true" />
      {quote && <p className="cc-editorial-quote">{quote}</p>}
      {body && <p className="cc-editorial-body">{body}</p>}
    </div>
  );
}
