import React, { useEffect, useState } from 'react';
import { motion, useTransform } from 'framer-motion';
import { clampScrollRange } from './scrollRange';

const CHAMBER_ENVIRONMENTS = [
  {
    tag: '01',
    name: 'THE INVESTIGATION ARCHIVE',
    desktop: `${import.meta.env.BASE_URL}environments/continental/chamber-01-archive/background-desktop.webp`,
    mobile: `${import.meta.env.BASE_URL}environments/continental/chamber-01-archive/background-mobile.webp`,
    scrimClass: 'cc-room-readability-scrim--left',
    spotClass: 'cc-room-spot--archive',
  },
  {
    tag: '02',
    name: "THE PRIVATE ARCHITECT'S STUDY",
    desktop: `${import.meta.env.BASE_URL}environments/continental/chamber-02-architecture/background-desktop.webp`,
    mobile: `${import.meta.env.BASE_URL}environments/continental/chamber-02-architecture/background-mobile.webp`,
    scrimClass: 'cc-room-readability-scrim--left',
    spotClass: 'cc-room-spot--study',
  },
  {
    tag: '03',
    name: 'THE PRECISION WORKSHOP',
    desktop: `${import.meta.env.BASE_URL}environments/continental/chamber-03-workshop/background-desktop.webp`,
    mobile: `${import.meta.env.BASE_URL}environments/continental/chamber-03-workshop/background-mobile.webp`,
    scrimClass: 'cc-room-readability-scrim--right',
    spotClass: 'cc-room-spot--workshop',
  },
  {
    tag: '04',
    name: 'THE VERIFICATION LABORATORY',
    desktop: `${import.meta.env.BASE_URL}environments/continental/chamber-04-verification/background-desktop.webp`,
    mobile: `${import.meta.env.BASE_URL}environments/continental/chamber-04-verification/background-mobile.webp`,
    scrimClass: 'cc-room-readability-scrim--left',
    spotClass: 'cc-room-spot--lab',
  },
];

/**
 * Photorealistic Continental room backdrop per horizontal chamber.
 * Honest single-camera horizontal pan, localized text readability gradient,
 * calibrated artifact lighting harmony, and next-chamber preloading.
 */
export default function ChamberEnvironment({
  index,
  isActive = false,
  timing,
  scrollProgress,
  pinned,
  reducedMotion,
}) {
  const env = CHAMBER_ENVIRONMENTS[index] || CHAMBER_ENVIRONMENTS[0];
  const [imgFailed, setImgFailed] = useState(false);

  // Sensible preloading of the next room as soon as the visitor enters the current chamber
  useEffect(() => {
    if (!isActive || typeof window === 'undefined') return;
    const next = CHAMBER_ENVIRONMENTS[index + 1];
    if (!next) return;
    const preload = new window.Image();
    preload.decoding = 'async';
    preload.src = window.innerWidth < 640 ? next.mobile : next.desktop;
  }, [isActive, index]);

  const center = timing?.center ?? index / 3;
  const inStart = timing?.inBand ? timing.inBand[0] : center - 0.24;
  const settleAt = timing?.settleAt ?? center;
  const outStart = timing?.disengageStart ?? center;
  const outEnd = timing?.outBand ? timing.outBand[1] : center + 0.24;

  const [farIn, farOut] = clampScrollRange([inStart, center, outEnd], [40, 0, -40]);
  const [fgIn, fgOut] = clampScrollRange([inStart, center, outEnd], [-18, 0, 18]);

  const lightStops =
    index === 0
      ? [outStart, outEnd]
      : index === 3
        ? [inStart, settleAt]
        : [inStart, settleAt, outStart, outEnd];
  const lightValues =
    index === 0
      ? [1, 0.34]
      : index === 3
        ? [0.34, 1]
        : [0.34, 1, 1, 0.34];

  const [lightIn, lightOut] = clampScrollRange(lightStops, lightValues);

  const seamStart = timing?.inBand ? timing.inBand[0] : 0;
  const seamMid = timing?.inBand ? (timing.inBand[0] + timing.inBand[1]) * 0.5 : 0.1;
  const seamEnd = timing?.inBand ? timing.inBand[1] : 0.2;
  const [seamIn, seamOut] = clampScrollRange([seamStart, seamMid, seamEnd], [0.16, 1, 0.18]);

  const farX = useTransform(scrollProgress, farIn, farOut);
  const fgX = useTransform(scrollProgress, fgIn, fgOut);
  const lightOpacity = useTransform(scrollProgress, lightIn, lightOut);
  const seamOpacity = useTransform(scrollProgress, seamIn, seamOut);

  const activeParallax = pinned && !reducedMotion;

  return (
    <>
      {index > 0 && (
        <motion.div
          className="op-chamber-seam"
          style={activeParallax ? { opacity: seamOpacity } : undefined}
          aria-hidden="true"
        >
          <span className="op-chamber-seam-core" />
        </motion.div>
      )}

      <div className={`op-room op-room--${index + 1}`} aria-hidden="true">
        {!imgFailed && (
          <motion.div
            className="cc-room-rear"
            style={activeParallax ? { x: farX, opacity: lightOpacity } : undefined}
          >
            <picture className="cc-room-picture">
              <source media="(max-width: 639px)" srcSet={env.mobile} />
              <img
                src={env.desktop}
                alt=""
                className="cc-room-img"
                loading={index === 0 ? 'eager' : 'lazy'}
                decoding="async"
                onError={() => setImgFailed(true)}
              />
            </picture>
          </motion.div>
        )}

        {/* Localized readability gradient strictly behind text region, preserving crisp room photography */}
        <div className={`cc-room-readability-scrim ${env.scrimClass}`} />

        {/* Matched studio rim/contact illumination harmonization around active artifact */}
        <motion.div
          className="cc-room-fg"
          style={activeParallax ? { x: fgX, opacity: lightOpacity } : undefined}
        >
          <div className={`cc-room-spot ${env.spotClass}`} />
          <div className="cc-room-vignette" />
        </motion.div>

        <div className="op-room-index">
          <span>SANCTUM // {env.tag}</span> {env.name}
        </div>
      </div>
    </>
  );
}
