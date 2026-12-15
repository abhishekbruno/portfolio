import React from 'react';
import { motion, useTransform } from 'framer-motion';
import { clampScrollRange } from './scrollRange';

const ROOM_NAMES = ['THE INQUIRY', 'THE PRIVATE STUDY', 'THE MECHANICAL GALLERY', 'THE VERIFICATION'];

/**
 * Layered 2.5D architectural room system for each horizontal chapter.
 * - Chapter 02 (`index === 1`): Private Study (dark walnut walls + marble desk)
 * - Chapter 03 (`index === 2`): Private Mechanical Gallery (charcoal stone bays + marble plinth)
 * - Chapters 01 & 04 (`index === 0, 3`): Preserved untouched.
 */
export default function ChamberEnvironment({
  index,
  timing,
  scrollProgress,
  pinned,
  reducedMotion
}) {
  const center = timing?.center ?? index / 3;
  const inStart = timing?.inBand ? timing.inBand[0] : center - 0.24;
  const settleAt = timing?.settleAt ?? center;
  const outStart = timing?.disengageStart ?? center;
  const outEnd = timing?.outBand ? timing.outBand[1] : center + 0.24;

  // 3-depth parallax planes (far architecture -> mid desk/plinth -> foreground edge sheen)
  const [farIn, farOut] = clampScrollRange(
    [inStart, center, outEnd],
    [38, 0, -38]
  );
  const [midIn, midOut] = clampScrollRange(
    [inStart, center, outEnd],
    [18, 0, -18]
  );
  const [fgIn, fgOut] = clampScrollRange(
    [inStart, center, outEnd],
    [-26, 0, 26]
  );

  // Room practical lighting rises smoothly during Stage C and dims gradually in Stage A
  const lightStops =
    index === 0
      ? [outStart, outEnd]
      : index === 3
        ? [inStart, settleAt]
        : [inStart, settleAt, outStart, outEnd];
  const lightValues =
    index === 0
      ? [1, 0.36]
      : index === 3
        ? [0.36, 1]
        : [0.36, 1, 1, 0.36];

  const [lightIn, lightOut] = clampScrollRange(lightStops, lightValues);

  // Inter-chamber crimson threshold beam illuminates across Stage B boundary crossing
  const seamStart = timing?.inBand ? timing.inBand[0] : 0;
  const seamMid = timing?.inBand ? (timing.inBand[0] + timing.inBand[1]) * 0.5 : 0.1;
  const seamEnd = timing?.inBand ? timing.inBand[1] : 0.2;
  const [seamIn, seamOut] = clampScrollRange(
    [seamStart, seamMid, seamEnd],
    [0.12, 1, 0.14]
  );

  const farX = useTransform(scrollProgress, farIn, farOut);
  const midX = useTransform(scrollProgress, midIn, midOut);
  const fgX = useTransform(scrollProgress, fgIn, fgOut);
  const lightOpacity = useTransform(scrollProgress, lightIn, lightOut);
  const seamOpacity = useTransform(scrollProgress, seamIn, seamOut);

  const activeParallax = pinned && !reducedMotion;

  return (
    <>
      {/* Shared architectural threshold jamb & crimson seam light straddling chamber boundary */}
      {index > 0 && (
        <motion.div
          className="op-chamber-seam"
          style={activeParallax ? { opacity: seamOpacity } : undefined}
          aria-hidden="true"
        >
          <span className="op-chamber-seam-beam" />
          <span className="op-chamber-seam-flare" />
        </motion.div>
      )}

      {index === 1 ? (
        <div className="op-room op-room--2 op-study-room" aria-hidden="true">
          {/* Layer 1 (Far): Dark oiled walnut paneling, restrained brass reveal & rear-left crimson alcove */}
          <motion.div
            className="op-study-wall"
            style={activeParallax ? { x: farX, opacity: lightOpacity } : undefined}
          >
            <div className="op-study-cornice" />
            <div className="op-study-panel op-study-panel--left" />
            <div className="op-study-panel op-study-panel--center" />
            <div className="op-study-panel op-study-panel--right" />
            <div className="op-study-brass-inlay" />
            <div className="op-study-alcove-crimson" />
          </motion.div>

          {/* Layer 2 (Midground): Warm tungsten desk pool & black veined marble + walnut writing surface */}
          <motion.div
            className="op-study-midplane"
            style={activeParallax ? { x: midX, opacity: lightOpacity } : undefined}
          >
            <div className="op-study-tungsten-beam" />
            <div className="op-study-desk">
              <div className="op-study-desk-marble" />
              <div className="op-study-desk-apron" />
              <div className="op-study-desk-tungsten-pool" />
              <div className="op-study-desk-crimson-catch" />
            </div>
          </motion.div>

          {/* Layer 3 (Foreground): Quiet readable typography vignette & sparse ambient dust */}
          <motion.div
            className="op-study-foreground"
            style={activeParallax ? { x: fgX, opacity: lightOpacity } : undefined}
          />
          <div className="op-study-dust">
            <span className="op-study-mote op-study-mote--1" />
            <span className="op-study-mote op-study-mote--2" />
            <span className="op-study-mote op-study-mote--3" />
            <span className="op-study-mote op-study-mote--4" />
            <span className="op-study-mote op-study-mote--5" />
          </div>
          <div className="op-room-index">
            <span>ARCHIVE // 02</span> {ROOM_NAMES[1]}
          </div>
        </div>
      ) : index === 2 ? (
        <div className="op-room op-room--3 op-gallery-room" aria-hidden="true">
          {/* Layer 1 (Far): Private mechanical gallery stonework, brass inlay & restrained crimson side bounce */}
          <motion.div
            className="op-gallery-wall"
            style={activeParallax ? { x: farX, opacity: lightOpacity } : undefined}
          >
            <div className="op-gallery-cornice" />
            <div className="op-gallery-bay op-gallery-bay--left" />
            <div className="op-gallery-bay op-gallery-bay--right" />
            <div className="op-gallery-brass-trim" />
            <div className="op-gallery-crimson-bounce" />
          </motion.div>

          {/* Layer 2 (Midground): Overhead warm tungsten cone & continuous black marble pedestal surface */}
          <motion.div
            className="op-gallery-midplane"
            style={activeParallax ? { x: midX, opacity: lightOpacity } : undefined}
          >
            <div className="op-gallery-tungsten-cone" />
            <div className="op-gallery-plinth">
              <div className="op-gallery-plinth-stone" />
              <div className="op-gallery-plinth-bevel" />
              <div className="op-gallery-plinth-pool" />
            </div>
          </motion.div>

          {/* Layer 3 (Foreground): Right typography clarity shield & restrained drifting dust */}
          <motion.div
            className="op-gallery-foreground"
            style={activeParallax ? { x: fgX, opacity: lightOpacity } : undefined}
          />
          <div className="op-gallery-dust">
            <span className="op-gallery-mote op-gallery-mote--1" />
            <span className="op-gallery-mote op-gallery-mote--2" />
            <span className="op-gallery-mote op-gallery-mote--3" />
            <span className="op-gallery-mote op-gallery-mote--4" />
            <span className="op-gallery-mote op-gallery-mote--5" />
          </div>
          <div className="op-room-index">
            <span>ARCHIVE // 03</span> {ROOM_NAMES[2]}
          </div>
        </div>
      ) : (
        <div className={`op-room op-room--${index + 1}`} aria-hidden="true">
          {/* Depth Layer 1 (Far): Recessed architectural bays, ceiling header & engraved rings */}
          <motion.div
            className="op-room-architecture"
            style={activeParallax ? { x: farX, opacity: lightOpacity } : undefined}
          >
            <div className="op-room-ceiling" />
            <div className="op-room-bays">
              <i /><i /><i /><i />
            </div>
            <div className="op-room-engraving op-room-engraving--one" />
            <div className="op-room-engraving op-room-engraving--two" />
          </motion.div>

          {/* Depth Layer 2 (Midground): Practical crimson fixtures, light cone & perspective stone floor */}
          <motion.div
            className="op-room-midplane"
            style={activeParallax ? { x: midX, opacity: lightOpacity } : undefined}
          >
            <div className="op-room-fixture op-room-fixture--primary"><span /></div>
            <div className="op-room-fixture op-room-fixture--secondary"><span /></div>
            <div className="op-room-light-cone" />
            <div className="op-room-floor" />
            <div className="op-room-floor-glint" />
          </motion.div>

          {/* Depth Layer 3 (Foreground light accent & low haze) */}
          <motion.div
            className="op-room-foreground-accent"
            style={activeParallax ? { x: fgX, opacity: lightOpacity } : undefined}
          />
          <div className="op-room-mist" />
          <div className="op-room-dust" aria-hidden="true">
            {Array.from({ length: 7 }, (_, particle) => (
              <i
                key={particle}
                style={{
                  left: `${36 + particle * 8}%`,
                  top: `${20 + particle * 9}%`,
                  animationDuration: `${8 + particle * 1.2}s`,
                  animationDelay: `${particle * -1.9}s`
                }}
              />
            ))}
          </div>
          <div className="op-room-index">
            <span>ARCHIVE // {String(index + 1).padStart(2, '0')}</span> {ROOM_NAMES[index]}
          </div>
        </div>
      )}
    </>
  );
}
