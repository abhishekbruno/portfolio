import { useEffect, useRef, useState } from 'react';
import {
  DUST_ATLAS_URL,
  PARALLAX_DEPTHS,
  interpolateChamberAtmosphere,
} from './atmosphereConfig';

function getTierCount(width) {
  if (width >= 1280) return 116;
  if (width >= 640) return 84;
  return 44;
}

function createParticle(index, total, width, height) {
  const ratio = index / Math.max(1, total);
  // 42% distant micro-dust, 40% midground illuminated motes, 18% foreground optical bokeh
  const tier = ratio < 0.42 ? 0 : ratio < 0.82 ? 1 : 2;

  const spriteIdx =
    tier === 0
      ? 0
      : tier === 1
        ? index % 3 === 0
          ? 3
          : 1
        : 2;

  const radius =
    tier === 0
      ? 1.4 + Math.random() * 1.4
      : tier === 1
        ? 3.0 + Math.random() * 3.0
        : 7.5 + Math.random() * 7.5;

  const baseAlpha =
    tier === 0
      ? 0.08 + Math.random() * 0.1
      : tier === 1
        ? 0.15 + Math.random() * 0.2
        : 0.08 + Math.random() * 0.12;

  const depthFactor = tier === 0 ? 0.35 : tier === 1 ? 0.9 : 1.75;

  return {
    tier,
    spriteIdx,
    x: Math.random() * width,
    y: Math.random() * height,
    radius,
    baseAlpha,
    depthFactor,
    vxJitter: (Math.random() - 0.5) * 3.5,
    vyJitter: (Math.random() - 0.5) * 2.5,
    phase: Math.random() * Math.PI * 2,
    turbFreq: 0.45 + Math.random() * 0.65,
    life: Math.random() * 12,
    maxLife: 8 + Math.random() * 8,
    accentMix: tier > 0 && Math.random() < 0.16 ? 0.38 : 0.0,
  };
}

function computeLightConeGain(nx, ny, cones) {
  let gain = 0.28; // subtle ambient shadow survival
  for (let i = 0; i < cones.length; i += 1) {
    const c = cones[i];
    const dx = (nx - c.x) / Math.max(0.05, c.rx);
    const dy = (ny - c.y) / Math.max(0.05, c.ry);
    const d2 = dx * dx + dy * dy;
    if (d2 < 1.6) {
      gain += Math.exp(-d2 * 1.65) * 0.95 * c.strength;
    }
  }
  return Math.min(1.25, gain);
}

/**
 * Renders 4 pre-tinted offscreen canvases from the loaded 2x2 dust sprite atlas
 * (fallback radial soft discs while image loads so frame 1 is never empty).
 */
function buildFallbackSprites() {
  const sprites = [];
  for (let idx = 0; idx < 4; idx += 1) {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
      if (idx === 2) {
        grad.addColorStop(0, 'rgba(255,250,242,0.34)');
        grad.addColorStop(0.58, 'rgba(255,248,236,0.42)');
        grad.addColorStop(0.84, 'rgba(255,244,228,0.12)');
        grad.addColorStop(1, 'rgba(255,244,228,0)');
      } else {
        grad.addColorStop(0, 'rgba(255,252,246,0.92)');
        grad.addColorStop(0.42, 'rgba(255,248,238,0.36)');
        grad.addColorStop(1, 'rgba(255,248,238,0)');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 64);
    }
    sprites.push(c);
  }
  return sprites;
}

/**
 * AtmosphereLayer — Shared single-rAF simulation across all four Continental chambers:
 * - Persistent 3-tier dust particle simulation (distant micro, midground motes, foreground bokeh)
 * - Continuous scroll-velocity particle displacement (forward & reverse)
 * - Light-cone & text-quiet-zone visibility attenuation
 * - Damped camera-like cursor parallax CSS variables written onto stickyRootRef
 * - Automatic suspension when offscreen or hidden, zero extra WebGL contexts
 */
export default function AtmosphereLayer({
  stickyRootRef,
  viewportRef,
  scrollProgress,
  schedule,
  activeStage = 0,
  isPinnedMode = true,
  reducedMotion = false,
}) {
  const canvasRef = useRef(null);
  const [particleCountState, setParticleCountState] = useState(0);
  const [loopActive, setLoopActive] = useState(false);

  const inViewportRef = useRef(true);
  const docHiddenRef = useRef(
    typeof document !== 'undefined' ? document.hidden : false
  );
  const activeStageRef = useRef(activeStage);
  const isPinnedRef = useRef(isPinnedMode);

  useEffect(() => {
    activeStageRef.current = activeStage;
    isPinnedRef.current = isPinnedMode;
  }, [activeStage, isPinnedMode]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const canvas = canvasRef.current;
    const stickyEl = stickyRootRef?.current;
    const viewportEl = viewportRef?.current || stickyEl;
    if (!canvas || !viewportEl) return undefined;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return undefined;

    let width = Math.max(320, viewportEl.clientWidth || window.innerWidth);
    let height = Math.max(240, viewportEl.clientHeight || window.innerHeight);
    let dpr = Math.min(1.5, window.devicePixelRatio || 1);

    const resizeCanvas = () => {
      width = Math.max(320, viewportEl.clientWidth || window.innerWidth);
      height = Math.max(240, viewportEl.clientHeight || window.innerHeight);
      dpr = Math.min(1.5, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();

    const targetCount = getTierCount(width);
    const particles = Array.from({ length: targetCount }, (_, i) =>
      createParticle(i, targetCount, width, height)
    );
    setParticleCountState(particles.length);

    let sprites = buildFallbackSprites();
    let disposed = false;
    const atlasImg = new window.Image();
    atlasImg.decoding = 'async';
    atlasImg.onload = () => {
      if (disposed) return;
      const cell = Math.floor(atlasImg.width / 2);
      if (cell > 16) {
        const loaded = [];
        for (let idx = 0; idx < 4; idx += 1) {
          const sx = (idx % 2) * cell;
          const sy = Math.floor(idx / 2) * cell;
          const c = document.createElement('canvas');
          c.width = 96;
          c.height = 96;
          const cctx = c.getContext('2d');
          if (cctx) {
            cctx.drawImage(atlasImg, sx, sy, cell, cell, 0, 0, 96, 96);
          }
          loaded.push(c);
        }
        sprites = loaded;
      }
    };
    atlasImg.src = DUST_ATLAS_URL;

    // Damped cursor parallax state
    const pointerTarget = { x: 0, y: 0 };
    const pointerCurr = { x: 0, y: 0 };
    const isFinePointer = window.matchMedia?.('(pointer: fine)')?.matches ?? true;

    const onPointerMove = (e) => {
      if (reducedMotion || !isFinePointer) return;
      const rect = (stickyEl || viewportEl).getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerTarget.x = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
      pointerTarget.y = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
    };

    const onPointerLeave = () => {
      pointerTarget.x = 0;
      pointerTarget.y = 0;
    };

    const pointerSurface = stickyEl || viewportEl;
    pointerSurface.addEventListener('pointermove', onPointerMove, { passive: true });
    pointerSurface.addEventListener('pointerleave', onPointerLeave, { passive: true });

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => resizeCanvas())
        : null;
    ro?.observe(viewportEl);

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              inViewportRef.current = Boolean(entry?.isIntersecting);
              setLoopActive(inViewportRef.current && !docHiddenRef.current && !reducedMotion);
            },
            { rootMargin: '80px 0px', threshold: 0.01 }
          )
        : null;
    io?.observe(viewportEl);

    const onVisChange = () => {
      docHiddenRef.current = document.hidden;
      setLoopActive(inViewportRef.current && !docHiddenRef.current && !reducedMotion);
    };
    document.addEventListener('visibilitychange', onVisChange);

    setLoopActive(!reducedMotion && inViewportRef.current && !docHiddenRef.current);

    let lastProgress =
      isPinnedRef.current && scrollProgress?.get
        ? scrollProgress.get()
        : activeStageRef.current / 3;
    let smoothedScrollVel = 0;
    let simTime = 0;
    let lastTs = performance.now();
    let rafId = 0;

    const centers = schedule?.chamberCenters || [0, 0.333, 0.667, 1];

    const writeParallaxVars = (px, py, shiftAmt) => {
      if (!stickyEl) return;
      const st = stickyEl.style;
      st.setProperty('--atmo-px-far', `${(-px * PARALLAX_DEPTHS.far.x).toFixed(2)}px`);
      st.setProperty('--atmo-py-far', `${(-py * PARALLAX_DEPTHS.far.y).toFixed(2)}px`);
      st.setProperty('--atmo-px-env', `${(-px * PARALLAX_DEPTHS.env.x).toFixed(2)}px`);
      st.setProperty('--atmo-py-env', `${(-py * PARALLAX_DEPTHS.env.y).toFixed(2)}px`);
      st.setProperty('--atmo-px-mid', `${(-px * PARALLAX_DEPTHS.mid.x).toFixed(2)}px`);
      st.setProperty('--atmo-py-mid', `${(-py * PARALLAX_DEPTHS.mid.y).toFixed(2)}px`);
      st.setProperty('--atmo-px-asset', `${(px * PARALLAX_DEPTHS.asset.x).toFixed(2)}px`);
      st.setProperty('--atmo-py-asset', `${(py * PARALLAX_DEPTHS.asset.y).toFixed(2)}px`);
      st.setProperty('--atmo-transition-blur', `${(shiftAmt * 2.2).toFixed(2)}px`);
    };

    const renderFrame = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const curProgress =
        isPinnedRef.current && scrollProgress?.get
          ? scrollProgress.get()
          : activeStageRef.current / 3;
      const rawVel = (curProgress - lastProgress) / dt;
      lastProgress = curProgress;
      smoothedScrollVel += (rawVel - smoothedScrollVel) * (1 - Math.exp(-8.5 * dt));

      const atmo = interpolateChamberAtmosphere(curProgress, centers);

      // Damped cursor interpolation
      const pSmooth = reducedMotion ? 1 : 1 - Math.exp(-5.5 * dt);
      pointerCurr.x += (pointerTarget.x - pointerCurr.x) * pSmooth;
      pointerCurr.y += (pointerTarget.y - pointerCurr.y) * pSmooth;

      if (reducedMotion) {
        writeParallaxVars(0, 0, 0);
      } else {
        writeParallaxVars(pointerCurr.x, pointerCurr.y, atmo.shiftIntensity);
      }

      simTime += dt;
      ctx.clearRect(0, 0, width, height);

      const baseDriftX = atmo.drift[0];
      const baseDriftY = atmo.drift[1];
      // Horizontal wind coupled to scroll direction & velocity (reversible forward/backward)
      const scrollShiftPx = Math.max(-420, Math.min(420, -smoothedScrollVel * 480));

      for (let i = 0; i < particles.length; i += 1) {
        const pt = particles[i];

        if (!reducedMotion) {
          pt.life += dt;
          if (pt.life >= pt.maxLife) {
            pt.life = 0;
            pt.x = Math.random() * width;
            pt.y = height * (0.1 + Math.random() * 0.9);
          }

          const turbX = Math.sin(simTime * pt.turbFreq + pt.phase) * 4.5 * pt.depthFactor;
          const turbY = Math.cos(simTime * pt.turbFreq * 0.8 + pt.phase * 1.3) * 3.2 * pt.depthFactor;

          pt.x += (baseDriftX * pt.depthFactor + pt.vxJitter + turbX + scrollShiftPx * pt.depthFactor) * dt;
          pt.y += (baseDriftY * pt.depthFactor + pt.vyJitter + turbY) * dt;

          // Seamless wrap around viewport without resetting simulation
          if (pt.x < -30) pt.x += width + 60;
          else if (pt.x > width + 30) pt.x -= width + 60;
          if (pt.y < -30) pt.y += height + 60;
          else if (pt.y > height + 30) pt.y -= height + 60;
        }

        const parallaxX = reducedMotion
          ? 0
          : -pointerCurr.x * PARALLAX_DEPTHS.fg.x * (pt.depthFactor / 1.75);
        const parallaxY = reducedMotion
          ? 0
          : -pointerCurr.y * PARALLAX_DEPTHS.fg.y * (pt.depthFactor / 1.75);

        const drawX = pt.x + parallaxX;
        const drawY = pt.y + parallaxY;
        const nx = drawX / width;
        const ny = drawY / height;

        // Smooth lifecycle bell-curve fade
        const lifeFrac = pt.life / pt.maxLife;
        const lifeFade = Math.sin(Math.min(1, Math.max(0, lifeFrac)) * Math.PI);

        // Light-dependent illumination & shadow attenuation
        const lightGain = computeLightConeGain(nx, ny, atmo.lightCones);

        // Protect narrative typography legibility (dim large foreground bokeh inside quiet zone)
        let textQuietAtten = 1.0;
        if (nx >= atmo.textQuietZone.x0 && nx <= atmo.textQuietZone.x1) {
          textQuietAtten = pt.tier === 2 ? 0.24 : pt.tier === 1 ? 0.56 : 0.72;
        }

        const alpha = pt.baseAlpha * (reducedMotion ? 0.78 : lifeFade) * lightGain * textQuietAtten;
        if (alpha < 0.012) continue;

        const r = Math.round(atmo.dustRgb[0] * (1 - pt.accentMix) + atmo.accentRgb[0] * pt.accentMix);
        const g = Math.round(atmo.dustRgb[1] * (1 - pt.accentMix) + atmo.accentRgb[1] * pt.accentMix);
        const b = Math.round(atmo.dustRgb[2] * (1 - pt.accentMix) + atmo.accentRgb[2] * pt.accentMix);

        const d = pt.radius * 2;
        ctx.save();
        ctx.globalAlpha = Math.min(0.68, alpha);
        ctx.globalCompositeOperation = 'screen';
        ctx.drawImage(sprites[pt.spriteIdx], drawX - pt.radius, drawY - pt.radius, d, d);
        if (pt.tier > 0 && lightGain > 0.55) {
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${Math.min(0.45, alpha * 0.65).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(drawX, drawY, pt.radius * (pt.tier === 2 ? 0.62 : 0.5), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    };

    const tick = (now) => {
      if (disposed) return;
      if (inViewportRef.current && !docHiddenRef.current && !reducedMotion) {
        renderFrame(now);
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    // Draw immediate initial frame (also serves as clean static frame under reducedMotion)
    renderFrame(performance.now());
    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(tick);
    }

    const restartObs =
      typeof IntersectionObserver !== 'undefined' && !reducedMotion
        ? new IntersectionObserver(([entry]) => {
            if (entry?.isIntersecting && !docHiddenRef.current && rafId === 0) {
              lastTs = performance.now();
              rafId = window.requestAnimationFrame(tick);
            }
          })
        : null;
    restartObs?.observe(viewportEl);

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      io?.disconnect();
      restartObs?.disconnect();
      document.removeEventListener('visibilitychange', onVisChange);
      pointerSurface.removeEventListener('pointermove', onPointerMove);
      pointerSurface.removeEventListener('pointerleave', onPointerLeave);
      sprites = [];
    };
  }, [stickyRootRef, viewportRef, scrollProgress, schedule, reducedMotion]);

  return (
    <div className="atmo-dust-layer" aria-hidden="true">
      <canvas
        ref={canvasRef}
        className="atmo-dust-canvas"
        data-atmo-particles={particleCountState}
        data-atmo-active={loopActive ? 'true' : 'false'}
      />
    </div>
  );
}
