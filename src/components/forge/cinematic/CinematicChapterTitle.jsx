import React, { useMemo } from 'react';
import { motion, useTransform } from 'framer-motion';
import { clampScrollRange } from '../scrollRange';
import ChapterNumeralPresentation from './ChapterNumeralPresentation';

function ScrubbedLetter({
  char,
  isAccent,
  lineIdx,
  charInLine,
  lineLength,
  entryProgress,
  entryStart,
  entryEnd,
  exitProgress,
  exitStart,
  exitEnd,
  hasExit,
}) {
  const span = Math.max(0.01, entryEnd - entryStart);
  // Sequential horizontal line-by-line entry: Line 0 [0.14..0.44], Line 1 [0.30..0.62]
  const lineBase = lineIdx === 0 ? 0.14 : 0.30;
  const lineDuration = 0.30;
  const lineRatio = lineLength <= 1 ? 0 : charInLine / (lineLength - 1);
  const cStart = entryStart + span * (lineBase + lineRatio * lineDuration * 0.58);
  const cEnd = entryStart + span * Math.min(0.68, lineBase + lineDuration * (0.45 + 0.55 * lineRatio));

  const inOpacity = useTransform(entryProgress, ...clampScrollRange([cStart, cEnd], [0.04, 1]));
  const inX = useTransform(entryProgress, ...clampScrollRange([cStart, cEnd], [42, 0]));

  const outSpan = Math.max(0.01, exitEnd - exitStart);
  const exStart = hasExit
    ? exitStart + outSpan * (0.14 + (1 - lineRatio) * 0.22 + lineIdx * 0.08)
    : 0.998;
  const exEnd = hasExit ? Math.min(exitEnd, exStart + outSpan * 0.58) : 0.999;

  const outOpacity = useTransform(
    exitProgress,
    ...clampScrollRange(hasExit ? [exStart, exEnd] : [0.998, 0.999], hasExit ? [1, 0.04] : [1, 1])
  );
  const outX = useTransform(
    exitProgress,
    ...clampScrollRange(hasExit ? [exStart, exEnd] : [0.998, 0.999], hasExit ? [0, -44] : [0, 0])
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
 *   [0X Forged Titanium]  WARM IVORY DISPLAY HEADING
 *
 * Reversible clip-masked horizontal letter reveal + sequential exit.
 */
export default function CinematicChapterTitle({
  num = '01',
  chamberTag = 'CHAMBER 01',
  subtitleTag = 'INVESTIGATION',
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
  const metaStart = entryStart + span * 0.04;
  const metaEnd = entryStart + span * 0.30;

  const metaInOpacity = useTransform(entryProgress, ...clampScrollRange([metaStart, metaEnd], [0, 1]));
  const metaInX = useTransform(entryProgress, ...clampScrollRange([metaStart, metaEnd], [38, 0]));
  const outSpan = Math.max(0.01, exitEnd - exitStart);
  const metaOutOpacity = useTransform(
    exitProgress,
    ...clampScrollRange(
      hasExit ? [exitStart + outSpan * 0.14, exitEnd] : [0.998, 0.999],
      hasExit ? [1, 0] : [1, 1]
    )
  );
  const metaOutX = useTransform(
    exitProgress,
    ...clampScrollRange(
      hasExit ? [exitStart + outSpan * 0.14, exitEnd] : [0.998, 0.999],
      hasExit ? [0, -36] : [0, 0]
    )
  );
  const metaOpacity = useTransform([metaInOpacity, metaOutOpacity], ([i, o]) => i * o);
  const metaX = useTransform([metaInX, metaOutX], ([i, o]) => i + o);

  const lineData = useMemo(() => {
    const cleanAccent = accentWord.trim().toUpperCase();
    return lines.map((line, lIdx) => {
      const words = line.split(' ');
      let charInLine = 0;
      const totalInLine = line.replace(/\s+/g, '').length;
      const tokens = words.map((word, wIdx) => {
        const isCrimson = Boolean(cleanAccent && word.toUpperCase() === cleanAccent);
        const chars = word.split('').map((ch) => {
          const item = { ch, isCrimson, charInLine };
          charInLine += 1;
          return item;
        });
        return { word, wIdx, chars };
      });
      return { lIdx, tokens, totalInLine: Math.max(1, totalInLine) };
    });
  }, [lines, accentWord]);

  const fullHeadingText = lines.join(' ');
  const isStatic = !animate || reducedMotion;

  return (
    <header className={`cc-header ${className}`}>
      {isStatic ? (
        <div className="cc-meta-row">
          <span className="cc-meta-pip" aria-hidden="true" />
          <span className="cc-meta-chamber">{chamberTag}</span>
          <span className="cc-meta-sep" aria-hidden="true">/</span>
          <span className="cc-meta-sub">{subtitleTag}</span>
        </div>
      ) : (
        <motion.div className="cc-meta-row" style={{ opacity: metaOpacity, x: metaX }}>
          <span className="cc-meta-pip" aria-hidden="true" />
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
          {lineData.map((lineObj) => (
            <span key={lineObj.lIdx} className="cc-line-mask">
              <span className="cc-line-inner">
                {lineObj.tokens.map((wordObj, wIdx) => (
                  <React.Fragment key={wIdx}>
                    <span className="cc-word-nowrap">
                      {isStatic
                        ? wordObj.chars.map((c) => (
                            <span
                              key={`${lineObj.lIdx}-${c.charInLine}`}
                              aria-hidden="true"
                              className={c.isCrimson ? 'cc-char cc-char--crimson' : 'cc-char'}
                            >
                              {c.ch}
                            </span>
                          ))
                        : wordObj.chars.map((c) => (
                            <ScrubbedLetter
                              key={`${lineObj.lIdx}-${c.charInLine}`}
                              char={c.ch}
                              isAccent={c.isCrimson}
                              lineIdx={lineObj.lIdx}
                              charInLine={c.charInLine}
                              lineLength={lineObj.totalInLine}
                              entryProgress={entryProgress}
                              entryStart={entryStart}
                              entryEnd={entryEnd}
                              exitProgress={exitProgress}
                              exitStart={exitStart}
                              exitEnd={exitEnd}
                              hasExit={hasExit}
                            />
                          ))}
                    </span>
                    {wIdx < lineObj.tokens.length - 1 && (
                      <span aria-hidden="true" className="cc-word-space">&nbsp;</span>
                    )}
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
