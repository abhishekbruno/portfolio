import React, { useEffect, useRef, useState } from 'react';
import HeroAtmosphereDust from './HeroAtmosphereDust';
import { HERO_QUALITY_CONFIG } from './heroQualityEngine';
import { sampleMidnightLighting } from './midnightLightCues';
import './hero-atmosphere.css';

/**
 * CinematicHeroLighting — "THE CONTINENTAL — MIDNIGHT AFTERMATH"
 *
 * Replaces the static CSS/SVG colonnade background with a live Unreal Engine 5.8
 * animated architectural environment delivered as seamless adaptive WebM VP9 tiers
 * + static WebP fallback, foreground multi-depth dust canvas, optical peripheral
 * falloff, left-side readability protection, offscreen/tab pause preserving currentTime,
 * and frame-accurate lighting signal synchronization with the 3D AB Medallion.
 */
export default function CinematicHeroLighting({
  layer = 'all',
  qualityTier = 'ultra',
  envLightRef = null,
  onEnvSample = null,
  onThunderCue = null,
  reducedMotion = false,
}) {
  const videoRef = useRef(null);
  const [failedSrc, setFailedSrc] = useState(null);

  const cfg = HERO_QUALITY_CONFIG[reducedMotion ? 'static' : qualityTier] || HERO_QUALITY_CONFIG.balanced;
  const videoFailed = Boolean(cfg.videoSrc && failedSrc === cfg.videoSrc);
  const shouldPlayVideo = Boolean(cfg.enableVideo && cfg.videoSrc && !videoFailed && !reducedMotion);

  // Shared pointer parallax updating GPU CSS variables on #hero (idle-sleeping rAF lerp)
  useEffect(() => {
    if (layer === 'midground' || typeof window === 'undefined') return undefined;
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    const heroSection = document.getElementById('hero');
    if (!heroSection || reducedMotion || isTouch || !cfg.enableParallax) {
      heroSection?.style.setProperty('--mc-px', '0');
      heroSection?.style.setProperty('--mc-py', '0');
      return undefined;
    }

    const currentPos = { x: 0, y: 0 };
    const targetPos = { x: 0, y: 0 };
    let isPointerInside = false;
    let animId = 0;
    let isRunning = false;
    const LERP_FACTOR = 0.05;

    const applyVars = (x, y) => {
      heroSection.style.setProperty('--mc-px', x.toFixed(4));
      heroSection.style.setProperty('--mc-py', y.toFixed(4));
    };

    const updateMotion = () => {
      const dx = targetPos.x - currentPos.x;
      const dy = targetPos.y - currentPos.y;
      currentPos.x += dx * LERP_FACTOR;
      currentPos.y += dy * LERP_FACTOR;
      applyVars(currentPos.x, currentPos.y);

      if (!isPointerInside && Math.abs(dx) < 0.001 && Math.abs(dy) < 0.001) {
        currentPos.x = targetPos.x;
        currentPos.y = targetPos.y;
        applyVars(currentPos.x, currentPos.y);
        isRunning = false;
        return;
      }
      animId = requestAnimationFrame(updateMotion);
    };

    const wakeLoop = () => {
      if (!isRunning) {
        isRunning = true;
        animId = requestAnimationFrame(updateMotion);
      }
    };

    const onPointerMove = (e) => {
      const rect = heroSection.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetPos.x = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
      targetPos.y = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
      isPointerInside = true;
      wakeLoop();
    };

    const onPointerLeave = () => {
      isPointerInside = false;
      targetPos.x = 0;
      targetPos.y = 0;
      wakeLoop();
    };

    heroSection.addEventListener('pointermove', onPointerMove, { passive: true });
    heroSection.addEventListener('pointerleave', onPointerLeave, { passive: true });

    return () => {
      cancelAnimationFrame(animId);
      heroSection.removeEventListener('pointermove', onPointerMove);
      heroSection.removeEventListener('pointerleave', onPointerLeave);
      heroSection.style.removeProperty('--mc-px');
      heroSection.style.removeProperty('--mc-py');
    };
  }, [layer, reducedMotion, cfg.enableParallax]);

  // Pause/resume live video cleanly when scrolling offscreen or hiding tab (preserves currentTime!)
  useEffect(() => {
    if (layer === 'midground' || !shouldPlayVideo || typeof window === 'undefined') return undefined;
    const video = videoRef.current;
    const heroSection = document.getElementById('hero') || video;
    if (!video) return undefined;

    let inView = true;
    let tabVisible = !document.hidden;

    const syncPlayback = () => {
      if (inView && tabVisible) {
        const p = video.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } else {
        video.pause();
      }
    };

    const obs =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              inView = Boolean(entry?.isIntersecting);
              syncPlayback();
            },
            { threshold: 0.02 }
          )
        : null;
    if (heroSection) obs?.observe(heroSection);

    const onVis = () => {
      tabVisible = !document.hidden;
      syncPlayback();
    };
    document.addEventListener('visibilitychange', onVis);
    syncPlayback();

    return () => {
      obs?.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [layer, shouldPlayVideo, cfg.videoSrc]);

  // Frame-accurate lighting cue sampler updating Hero-owned envLightRef via callback
  useEffect(() => {
    if (layer !== 'midground' || reducedMotion || !cfg.enableSync || !onEnvSample || typeof window === 'undefined') {
      onEnvSample?.({ t: 0, lightning: 0, crimson: 0.25, moonlight: 1.0 });
      return undefined;
    }

    let rafId = 0;
    let inView = true;
    let tabVisible = !document.hidden;
    let wasLightning = false;
    const heroSection = document.getElementById('hero');

    const obs =
      typeof IntersectionObserver !== 'undefined' && heroSection
        ? new IntersectionObserver(
            ([entry]) => {
              inView = Boolean(entry?.isIntersecting);
            },
            { threshold: 0.02 }
          )
        : null;
    if (heroSection) obs?.observe(heroSection);

    const onVis = () => {
      tabVisible = !document.hidden;
    };
    document.addEventListener('visibilitychange', onVis);

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      if (!inView || !tabVisible) return;
      const vid = document.getElementById('mc-hero-video');
      const vTime = vid && !vid.paused ? vid.currentTime : (performance.now() * 0.001) % 48;
      const sample = sampleMidnightLighting(vTime);
      onEnvSample(sample);
      if (sample.lightning > 0.52 && !wasLightning) {
        wasLightning = true;
        onThunderCue?.();
      } else if (sample.lightning < 0.2) {
        wasLightning = false;
      }
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      obs?.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [layer, reducedMotion, cfg.enableSync, onEnvSample, onThunderCue]);

  if (layer === 'midground') {
    return (
      <div className="mc-midground-root" aria-hidden="true">
        {/* Multi-depth foreground suspended dust & subtle window-beam haze */}
        <div className="mc-parallax-layer mc-parallax-midground">
          <HeroAtmosphereDust
            count={cfg.dustCount}
            envLightRef={envLightRef}
            active={!reducedMotion && cfg.dustCount > 0}
          />
          <div className="mc-window-haze" />
        </div>

        {/* Soft optical peripheral falloff (never blurs text, nav, buttons or medallion) */}
        <div className="mc-peripheral-optics" />

        {/* Left typography contrast shield & outer architectural perimeter falloff */}
        <div className="mc-readability-vignette" />
      </div>
    );
  }

  return (
    <div className="mc-env-root" aria-hidden="true">
      <div className="mc-parallax-layer mc-parallax-distant">
        <div className="mc-video-shell">
          {shouldPlayVideo ? (
            <video
              id="mc-hero-video"
              ref={videoRef}
              key={cfg.videoSrc}
              src={cfg.videoSrc}
              poster={typeof window !== 'undefined' && window.innerWidth < 768 ? cfg.posterMobile : cfg.posterDesktop}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              onError={() => setFailedSrc(cfg.videoSrc)}
              className="mc-env-video"
            />
          ) : (
            <picture>
              <source media="(max-width: 767px)" srcSet={cfg.posterMobile} />
              <img
                src={cfg.posterDesktop}
                alt=""
                width={1920}
                height={1080}
                decoding="async"
                className="mc-env-static"
              />
            </picture>
          )}
          <div className="mc-env-grade" />
        </div>
      </div>
    </div>
  );
}
