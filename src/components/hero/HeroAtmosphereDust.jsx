import React, { useEffect, useRef } from 'react';

/**
 * HeroAtmosphereDust — Multi-depth suspended dust motes illuminated by the right-side window beam.
 * Uses a single lightweight 2D canvas, zero React rerenders, cursor parallax offset,
 * IntersectionObserver + visibilitychange pausing, and automatic disable when count <= 0.
 */
export default function HeroAtmosphereDust({ count = 0, envLightRef = null, active = true }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !active || count <= 0 || typeof window === 'undefined') return undefined;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return undefined;

    let rafId = 0;
    let inView = true;
    let visible = !document.hidden;
    let width = canvas.clientWidth || window.innerWidth;
    let height = canvas.clientHeight || window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let px = 0;
    let py = 0;
    let targetPx = 0;
    let targetPy = 0;

    const resize = () => {
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Seed particles across 3 depth layers (0: distant, 1: midground beam motes, 2: soft bokeh foreground)
    const particles = Array.from({ length: count }, (_, i) => {
      const layer = i % 5 === 0 ? 2 : i % 2 === 0 ? 1 : 0;
      const baseX = layer === 0 ? Math.random() : 0.34 + Math.random() * 0.66;
      return {
        x: baseX * width,
        y: Math.random() * height,
        layer,
        radius: layer === 2 ? 2.2 + Math.random() * 2.8 : layer === 1 ? 0.9 + Math.random() * 1.4 : 0.6 + Math.random() * 0.8,
        vx: (Math.random() - 0.5) * (layer === 2 ? 12 : 6),
        vy: -(2.5 + Math.random() * (layer === 2 ? 10 : 5)),
        phase: Math.random() * Math.PI * 2,
        freq: 0.4 + Math.random() * 0.9,
        baseAlpha: layer === 2 ? 0.08 + Math.random() * 0.1 : layer === 1 ? 0.14 + Math.random() * 0.22 : 0.06 + Math.random() * 0.1,
        warm: Math.random() > 0.42,
      };
    });

    const onPointerMove = (e) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      targetPx = Math.max(-1, Math.min(1, nx));
      targetPy = Math.max(-1, Math.min(1, ny));
    };

    const onVisibility = () => {
      visible = !document.hidden;
    };

    const heroEl = document.getElementById('hero') || canvas;
    const obs =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              inView = Boolean(entry?.isIntersecting);
            },
            { threshold: 0.01 }
          )
        : null;
    obs?.observe(heroEl);

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    let last = performance.now();
    const tick = (now) => {
      rafId = window.requestAnimationFrame(tick);
      if (!inView || !visible) {
        last = now;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now * 0.001;

      px += (targetPx - px) * 0.05;
      py += (targetPy - py) * 0.05;

      const env = envLightRef?.current;
      const lightning = env?.lightning || 0;
      const crimson = env?.crimson || 0;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += (p.vx + Math.sin(t * p.freq + p.phase) * (p.layer === 2 ? 7 : 3.5)) * dt;
        p.y += p.vy * dt;

        if (p.y < -16) {
          p.y = height + 16;
          p.x = (p.layer === 0 ? Math.random() : 0.34 + Math.random() * 0.66) * width;
        }
        if (p.x < -24) p.x = width + 24;
        if (p.x > width + 24) p.x = -24;

        // Parallax offset scales with depth layer (stronger than background video)
        const depthMul = p.layer === 2 ? 22 : p.layer === 1 ? 14 : 6;
        const dx = p.x + px * depthMul;
        const dy = p.y + py * (depthMul * 0.6);

        // Right-side light beam boosts particle visibility; keep left typography calm
        const nx = dx / Math.max(1, width);
        const beamBoost = nx > 0.42 ? 0.55 + (nx - 0.42) * 1.15 : 0.14;
        const alpha = Math.min(0.62, p.baseAlpha * beamBoost * (0.78 + 0.22 * Math.sin(t * 1.4 + p.phase)) + lightning * 0.12);
        if (alpha <= 0.01) continue;

        let r = p.warm ? 236 : 190;
        let g = p.warm ? 206 : 212;
        let b = p.warm ? 164 : 238;
        if (crimson > 0.45 && nx > 0.65 && p.layer === 1) {
          r = 225;
          g = 128;
          b = 140;
        }

        if (p.layer === 2) {
          const grad = ctx.createRadialGradient(dx, dy, 0, dx, dy, p.radius * 2.2);
          grad.addColorStop(0, `rgba(${r},${g},${b},${alpha.toFixed(3)})`);
          grad.addColorStop(0.45, `rgba(${r},${g},${b},${(alpha * 0.45).toFixed(3)})`);
          grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(dx, dy, p.radius * 2.2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(dx, dy, p.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      obs?.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [count, active, envLightRef]);

  if (!active || count <= 0) return null;
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="mc-dust-canvas"
    />
  );
}
