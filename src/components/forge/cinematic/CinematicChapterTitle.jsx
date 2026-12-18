import React, { useMemo } from 'react';
import { motion, useTransform } from 'framer-motion';
import { clampScrollRange } from '../scrollRange';
import ChapterNumeralPresentation from './ChapterNumeralPresentation';

function ScrubbedLetter({
  char,
  isAccent,
  charIndex,
  totalChars,
  entryProgress,
  letterWindowStart,
  letterWindowEnd,
  exitProgress,
  exitStart,
  exitEnd,
  hasExit,
}) {
  const ratio = totalChars <= 1 ? 0 : charIndex / (totalChars - 1);
  const windowLen = Math.max(0.02, letterWindowEnd - letterWindowStart);
  const cStart = letterWindowStart + ratio * windowLen * 0.56;
  const cEnd = Math.min(letterWindowEnd, cStart + windowLen * 0.44);

  const inOpacity = useTransform(entryProgress, ...clampScrollRange([cStart, cEnd], [0.04, 1]));
  const inX = useTransform(entryProgress, ...clampScrollRange([cStart, cEnd], [22, 0]));

  const exStart = hasExit ? exitStart + (1 - ratio) * (exitEnd - exitStart) * 0.25 : 0.998;
  const exEnd = hasExit ? exitEnd : 0.999;
  const outOpacity = useTransform(
    exitProgress,
    ...clampScrollRange(hasExit ? [exStart, exEnd] : [0.998, 0.999], hasExit ? [1, 0.04] : [1, 1])
  );
  const outX = useTransform(
    exitProgress,
    ...clampScrollRange(hasExit ? [exStart, exEnd] : [0.998, 0.999], hasExit ? [0, -32] : [0, 0])
  );

  const opacity = useTransform([inOpacity, outOpacity], ([i, o]) => i * o);
  const x = useTransform([inX, outX], ([i, o]) => i + o);

  return (
    <motion.span
      aria-hidden="true"
      className={isAccent ? 'cc-char cc-char--crimson' : 'cc-char'}
      style={{ opacity, x }}
    >
      {char === ' ' ? '\u00A0' : char}
    </motion.span>
  );
}

/**
 * Unified Continental chapter header lockup:
 *   CHAMBER 0X / DISCIPLINE
 *   [0X Sculpted Titanium]  MAIN CINEMATIC DISPLAY TITLE
 *
 * Uses reversible horizontal clip-masked letter reveal (20% - 60% span)
 * without vertical drops or arbitrary word isolation.
 */
export default function CinematicChapterTitle({
  num = '01',
  chamberTag = 'CHAMBER 01',
  subtitleTag = 'FAILURE ISOLATION',
  lines = ['IDENTIFY THE', 'PROBLEM'],
  accentWord = '',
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
  className = '',
}) {
  const span = Math.max(0.01, entryEnd - entryStart);
  const metaStart = entryStart + span * 0.06;
  const metaEnd = entryStart + span * 0.34;
  const letterStart = entryStart + span * 0.18;
  const letterEnd = entryStart + span * 0.60;

  const metaInOpacity = useTransform(entryProgress, ...clampScrollRange([metaStart, metaEnd], [0, 1]));
  const metaInX = useTransform(entryProgress, ...clampScrollRange([metaStart, metaEnd], [24, 0]));
  const metaOutOpacity = useTransform(
    exitProgress,
    ...clampScrollRange(hasExit ? [exitStart, exitEnd] : [0.998, 0.999], hasExit ? [1, 0] : [1, 1])
  );
  const metaOutX = useTransform(
    exitProgress,
    ...clampScrollRange(hasExit ? [exitStart, exitEnd] : [0.998, 0.999], hasExit ? [0, -34] : [0, 0])
  );
  const metaOpacity = useTransform([metaInOpacity, metaOutOpacity], ([i, o]) => i * o);
  const metaX = useTransform([metaInX, metaOutX], ([i, o]) => i + o);

  const flatTokens = useMemo(() => {
    const cleanAccent = accentWord.trim().toUpperCase();
    let idx = 0;
    const rows = lines.map((line) => {
      const words = line.split(' ');
      return words.map((word, wIdx) => {
        const isCrimson = Boolean(cleanAccent && word.toUpperCase() === cleanAccent);
        const chars = word.split('').map((ch) => {
          const item = { ch, isCrimson, index: idx };
          idx += 1;
          return item;
        });
        return { word, wIdx, chars, isCrimson };
      });
    });
    return { rows, totalChars: Math.max(1, idx) };
  }, [lines, accentWord]);

  const fullHeadingText = lines.join(' ');
  const isStatic = !animate || reducedMotion;

  return (
    <header className={`cc-header ${className}`}>
      {isStatic ? (
        <div className="cc-meta-row">
          <span className="cc-meta-chamber">{chamberTag}</span>
          <span className="cc-meta-sep" aria-hidden="true">/</span>
          <span className="cc-meta-sub">{subtitleTag}</span>
        </div>
      ) : (
        <motion.div className="cc-meta-row" style={{ opacity: metaOpacity, x: metaX }}>
          <span className="cc-meta-chamber">{chamberTag}</span>
          <span className="cc-meta-sep" aria-hidden="true">/</span>
          <span className="cc-meta-sub">{subtitleTag}</span>
        </motion.div>
      )}

      <div className={`cc-title-lockup cc-title-lockup--${sizeVariant}`}>
        <ChapterNumeralPresentation
          num={num}
          entryProgress={entryProgress}
          entryStart={entryStart}
          entryEnd={entryEnd}
          exitProgress={exitProgress}
          exitStart={exitStart}
          exitEnd={exitEnd}
          hasExit={hasExit}
          animate={animate}
          reducedMotion={reducedMotion}
          sizeVariant={sizeVariant}
        />

        <h3 className="cc-heading-display" aria-label={fullHeadingText}>
          <span className="sr-only">{fullHeadingText}</span>
          {flatTokens.rows.map((row, lineIdx) => (
            <span key={lineIdx} className="cc-line-mask">
              <span className="cc-line-inner">
                {row.map((wordObj, wIdx) => (
                  <React.Fragment key={wIdx}>
                    <span className="cc-word-nowrap">
                      {isStatic
                        ? wordObj.chars.map((c) => (
                            <span
                              key={c.index}
                              aria-hidden="true"
                              className={c.isCrimson ? 'cc-char cc-char--crimson' : 'cc-char'}
                            >
                              {c.ch}
                            </span>
                          ))
                        : wordObj.chars.map((c) => (
                            <ScrubbedLetter
                              key={c.index}
                              char={c.ch}
                              isAccent={c.isCrimson}
                              charIndex={c.index}
                              totalChars={flatTokens.totalChars}
                              entryProgress={entryProgress}
                              letterWindowStart={letterStart}
                              letterWindowEnd={letterEnd}
                              exitProgress={exitProgress}
                              exitStart={exitStart}
                              exitEnd={exitEnd}
                              hasExit={hasExit}
                            />
                          ))}
                    </span>
                    {wIdx < row.length - 1 && <span aria-hidden="true" className="cc-word-space">&nbsp;</span>}
                  </React.Fragment>
                ))}
              </span>
            </span>
          ))}
        </h3>
      </div>
    </header>
  );
}
