import React, { useEffect, useState } from 'react';
import { motion, useTransform } from 'framer-motion';
import { clampScrollRange } from './scrollRange';
import { CHAMBER_ATMOSPHERE, HAZE_TEXTURE_URL } from './atmosphere/atmosphereConfig';

const CHAMBER_ENVIRONMENTS = [
  {
    tag: '01',
    name: 'THE INVESTIGATION ARCHIVE',
    desktop: `${import.meta.env.BASE_URL}environments/continental/chamber-01-archive/background-desktop.webp`,
    mobile: `${import.meta.env.BASE_URL}environments/continental/chamber-01-archive/background-mobile.webp`,
    scrimClass: 'cc-room-readability-scrim--left',
    spotClass: 'cc-room-spot--archive',
    shaftClass: 'cc-room-shaft--archive',
  },
  {
    tag: '02',
    name: "THE PRIVATE ARCHITECT'S STUDY",
    desktop: `${import.meta.env.BASE_URL}environments/continental/chamber-02-architecture/background-desktop.webp`,
    mobile: `${import.meta.env.BASE_URL}environments/continental/chamber-02-architecture/background-mobile.webp`,
    scrimClass: 'cc-room-readability-scrim--left',
    spotClass: 'cc-room-spot--study',
    shaftClass: 'cc-room-shaft--study',
  },
  {
    tag: '03',
    name: 'THE PRECISION WORKSHOP',
    desktop: `${import.meta.env.BASE_URL}environments/continental/chamber-03-workshop/background-desktop.webp`,
    mobile: `${import.meta.env.BASE_URL}environments/continental/chamber-03-workshop/background-mobile.webp`,
    scrimClass: 'cc-room-readability-scrim--right',
    spotClass: 'cc-room-spot--workshop',
    shaftClass: 'cc-room-shaft--workshop',
  },
  {
    tag: '04',
    name: 'THE VERIFICATION LABORATORY',
    desktop: `${import.meta.env.BASE_URL}environments/continental/chamber-04-verification/background-desktop.webp`,
    mobile: `${import.meta.env.BASE_URL}environments/continental/chamber-04-verification/background-mobile.webp`,
    scrimClass: 'cc-room-readability-scrim--left',
    spotClass: 'cc-room-spot--lab',
    shaftClass: 'cc-room-shaft--lab',
  },
];

/**
 * Full-bleed photorealistic Continental chamber backdrop with 3 environmental
 * depth layers: distant architecture, elliptically masked peripheral DoF blur,
 * and volumetric light scattering shafts. Zero blur ever touches typography/UI.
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
  const atmoCfg = CHAMBER_ATMOSPHERE[index] || CHAMBER_ATMOSPHERE[0];
  const [imgFailed, setImgFailed] = useState(false);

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
  const outEnd = timing?.outBand ? timing.outBand[1] : center + 0.24;

  // Gentle horizontal parallax strictly smaller than .cc-room-rear's 8% side overscan
  const [farIn, farOut] = clampScrollRange([inStart, center, outEnd], [34, 0, -34]);
  const [fgIn, fgOut] = clampScrollRange([inStart, center, outEnd], [-16, 0, 16]);

  const seamStart = timing?.inBand ? timing.inBand[0] : 0;
  const seamMid = timing?.inBand ? (timing.inBand[0] + timing.inBand[1]) * 0.5 : 0.1;
  const seamEnd = timing?.inBand ? timing.inBand[1] : 0.2;
  const [seamIn, seamOut] = clampScrollRange([seamStart, seamMid, seamEnd], [0.45, 1, 0.55]);

  const farX = useTransform(scrollProgress, farIn, farOut);
  const fgX = useTransform(scrollProgress, fgIn, fgOut);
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

      <div
        className={`op-room op-room--${index + 1}`}
        style={{ '--room-edge-blur': `${atmoCfg.edgeBlurPx}px` }}
        aria-hidden="true"
      >
        {!imgFailed && (
          <>
            {/* Layer 01: Distant architectural depth plane */}
            <motion.div
              className="cc-room-rear"
              style={activeParallax ? { x: farX } : undefined}
            >
              <div className="cc-room-rear-parallax">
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
              </div>
            </motion.div>

            {/* Layer 02: Gradual elliptical peripheral optical lens blur (center 70% untouched) */}
            <motion.div
              className="cc-room-dof-perimeter"
              style={activeParallax ? { x: farX } : undefined}
            >
              <picture className="cc-room-picture">
                <source media="(max-width: 639px)" srcSet={env.mobile} />
                <img
                  src={env.desktop}
                  alt=""
                  className="cc-room-img"
                  loading="lazy"
                  decoding="async"
                />
              </picture>
            </motion.div>
          </>
        )}

        <div className={`cc-room-readability-scrim ${env.scrimClass}`} />
        <div className="cc-room-optical-vignette" />

        {/* Layer 03: Volumetric atmospheric shafts & localized chamber haze */}
        <div className="cc-room-volumetric">
          <div className={`cc-room-shaft ${env.shaftClass}`} />
          <div className="cc-room-haze-veil" style={{ backgroundImage: `url(${HAZE_TEXTURE_URL})` }} />
        </div>

        <motion.div
          className="cc-room-fg"
          style={activeParallax ? { x: fgX } : undefined}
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
