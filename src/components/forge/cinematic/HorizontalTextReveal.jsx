import React from 'react';
import { motion, useTransform } from 'framer-motion';
import { clampScrollRange } from '../scrollRange';

/**
 * Scroll-scrubbed local horizontal reveal & ordered exit wrapper.
 * Supports staggered exitOffset/exitWindow so interactive controls recede first,
 * followed by body copy, statements, and chapter headings.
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
  startFraction = 0.42,
  endFraction = 0.78,
  exitStartFraction = 0.0,
  exitEndFraction = 0.65,
  enterOffset = 30,
  exitOffset = -32,
}) {
  const span = Math.max(0.01, entryEnd - entryStart);
  const wStart = entryStart + span * startFraction;
  const wEnd = entryStart + span * endFraction;

  const inOpacity = useTransform(entryProgress, ...clampScrollRange([wStart, wEnd], [0, 1]));
  const inX = useTransform(entryProgress, ...clampScrollRange([wStart, wEnd], [enterOffset, 0]));

  const outSpan = Math.max(0.01, exitEnd - exitStart);
  const eStart = hasExit ? exitStart + outSpan * exitStartFraction : 0.998;
  const eEnd = hasExit ? exitStart + outSpan * exitEndFraction : 0.999;

  const outOpacity = useTransform(
    exitProgress,
    ...clampScrollRange(hasExit ? [eStart, eEnd] : [0.998, 0.999], hasExit ? [1, 0] : [1, 1])
  );
  const outX = useTransform(
    exitProgress,
    ...clampScrollRange(hasExit ? [eStart, eEnd] : [0.998, 0.999], hasExit ? [0, exitOffset] : [0, 0])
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
