import React, { useEffect, useRef } from 'react';

/**
 * AsciiEmblemCanvas — High-Density Aspect-Ratio-Locked Volumetric ASCII Renderer.
 *
 * Guarantees circular emblems (GitHub Octocat, Unreal Engine crest) stay geometrically
 * circular (1.00:1) on every browser/font by measuring actual rendered monospace glyph
 * width (`ctx.measureText('M').width / fontSize`) and deriving cellW & cellH from it.
 * Supports adaptive HIGH (60x36) / MED (42x25) density tiers, bright Continental palette
 * (#F4EFE7 / #E7E2D9 / #AAA49D / #65605F / #B52B3B), cursor spring physics, 4-layer depth
 * parallax, per-logo reversible assembly choreography, and offscreen/reduced-motion safety.
 */
const LAYER_OFFSETS = [-1.4, -0.4, 0.35, 0.9];

function drawGrid(ctx, particles, w, h, cols, rows, time, progress, hovered, px, py, reduced, id, glyphAspect) {
  ctx.clearRect(0, 0, w, h);

  // Lock true square geometry using measured monospace font advance ratio!
  const maxFontW = (w * 0.92) / (Math.max(1, cols) * glyphAspect);
  const maxFontH = (h * 0.92) / Math.max(1, rows);
  const fontSize = Math.max(4.5, Math.min(maxFontW, maxFontH));
  const cellW = fontSize * glyphAspect;
  const cellH = fontSize;
  const gridW = cols * cellW;
  const gridH = rows * cellH;
  const ox = (w - gridW) * 0.5;
  const oy = (h - gridH) * 0.5;

  ctx.font = `700 ${fontSize.toFixed(2)}px "IBM Plex Mono", "JetBrains Mono", Consolas, monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const ease = (v) => {
    const c = Math.max(0, Math.min(1, v));
    return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
  };
  const ep = reduced ? 1 : ease(progress);
  const scanPhase = (time * 0.32) % 1;

  for (let i = 0; i < particles.length; i++) {
    const pt = particles[i];
    const baseX = ox + (pt.c + 0.5) * cellW;
    const baseY = oy + (pt.r + 0.5) * cellH;

    let ax = 0;
    let ay = 0;
    let alphaMul = ep;
    if (ep < 0.999) {
      const inv = 1 - ep;
      if (id === 'python') {
        ax = (pt.s === 0 ? -1 : 1) * inv * gridW * 0.34;
        ay = Math.sin(pt.c * 0.3 + pt.r * 0.2) * inv * 10;
      } else if (id === 'github') {
        const dx = baseX - w * 0.5;
        const dy = baseY - h * 0.5;
        ax = dx * inv * 0.72;
        ay = dy * inv * 0.72;
      } else if (id === 'unreal') {
        const dx = baseX - w * 0.5;
        const dy = baseY - h * 0.5;
        const ang = inv * Math.PI * 0.7;
        const ca = Math.cos(ang);
        const sa = Math.sin(ang);
        ax = (dx * ca - dy * sa) - dx;
        ay = (dx * sa + dy * ca) - dy;
      } else if (id === 'fastapi') {
        const diag = (pt.c / cols + pt.r / rows) * 0.5;
        const lp = Math.max(0, Math.min(1, progress * 1.45 - diag * 0.5));
        alphaMul = lp;
        ax = (1 - lp) * 24;
        ay = -(1 - lp) * 32;
      } else if (id === 'docker') {
        if (pt.s === 1) {
          const st = Math.max(0, Math.min(1, progress * 1.5 - 0.22 - (pt.c / cols) * 0.16));
          ay = -(1 - st) * h * 0.4;
          alphaMul = st;
        } else {
          ay = inv * 16;
        }
      }
    }

    const depthFactor = LAYER_OFFSETS[pt.d] || 0;
    const x = baseX + ax + pt.dx + px * depthFactor * 4.5;
    const y = baseY + ay + pt.dy + py * depthFactor * 3.5;

    const scanDist = Math.abs(pt.r / Math.max(1, rows) - scanPhase);
    const scanBoost = !reduced && scanDist < 0.08 ? (1 - scanDist / 0.08) * 0.25 : 0;

    // Bright Continental high-contrast ASCII palette (#F4EFE7 / #E7E2D9 / #AAA49D / #B52B3B)
    if (pt.d === 3) {
      const crimsonAccent = hovered && (pt.c + pt.r) % 9 === 0;
      ctx.fillStyle = crimsonAccent
        ? `rgba(218, 66, 82, ${Math.min(1, 0.96 * alphaMul).toFixed(3)})`
        : `rgba(244, 239, 231, ${Math.min(1, (0.94 + scanBoost) * alphaMul).toFixed(3)})`;
    } else if (pt.d === 2) {
      ctx.fillStyle = `rgba(231, 226, 217, ${Math.min(1, (0.86 + scanBoost + (hovered ? 0.12 : 0)) * alphaMul).toFixed(3)})`;
    } else {
      ctx.fillStyle = hovered
        ? `rgba(181, 43, 59, ${Math.min(1, 0.85 * alphaMul).toFixed(3)})`
        : `rgba(170, 164, 157, ${Math.min(1, (0.72 + scanBoost * 0.5) * alphaMul).toFixed(3)})`;
    }

    ctx.fillText(pt.g, x, y);
  }
}

export default function AsciiEmblemCanvas({
  grid,
  progress = 1,
  hovered = false,
  reducedMotion = false,
  paused = false,
  className = '',
}) {
  const canvasRef = useRef(null);
  const stateRef = useRef({ progress, hovered, paused });

  useEffect(() => {
    stateRef.current = { progress, hovered, paused };
  }, [progress, hovered, paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !grid || typeof window === 'undefined') return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = 260;
    let height = 160;
    let glyphAspect = 0.6;
    let activeTier = grid.high || grid;
    let particles = [];

    const measureAndSetup = () => {
      const r = canvas.getBoundingClientRect();
      width = Math.max(120, Math.round(r.width || 260));
      height = Math.max(110, Math.round(r.height || 160));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Measure actual loaded monospace font advance-to-size ratio
      ctx.font = '700 100px "IBM Plex Mono", "JetBrains Mono", Consolas, monospace';
      const mw = ctx.measureText('M').width;
      glyphAspect = mw > 20 && mw < 95 ? mw / 100 : 0.6;

      // Adaptive density tier: HIGH on desktop, MED on compact screens
      activeTier = width >= 220 && grid.high ? grid.high : (grid.med || grid.high || grid);
      particles = (activeTier.cells || []).map((cell) => ({
        ...cell,
        dx: 0,
        dy: 0,
        vx: 0,
        vy: 0,
      }));
    };
    measureAndSetup();

    if (reducedMotion) {
      drawGrid(ctx, particles, width, height, activeTier.cols, activeTier.rows, 0, 1, false, 0, 0, true, grid.id, glyphAspect);
      return undefined;
    }

    let rafId = 0;
    let cursorX = -999;
    let cursorY = -999;
    let px = 0;
    let py = 0;
    let targetPx = 0;
    let targetPy = 0;

    const onPointerMove = (e) => {
      const r = canvas.getBoundingClientRect();
      cursorX = e.clientX - r.left;
      cursorY = e.clientY - r.top;
      targetPx = Math.max(-1, Math.min(1, ((cursorX / Math.max(1, r.width)) - 0.5) * 2));
      targetPy = Math.max(-1, Math.min(1, ((cursorY / Math.max(1, r.height)) - 0.5) * 2));
    };
    const onPointerLeave = () => {
      cursorX = -999;
      cursorY = -999;
      targetPx = 0;
      targetPy = 0;
    };

    const parent = canvas.closest('.ascii-terminal-card') || canvas;
    parent.addEventListener('pointermove', onPointerMove, { passive: true });
    parent.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('resize', measureAndSetup, { passive: true });

    let last = performance.now();
    const tick = (now) => {
      rafId = window.requestAnimationFrame(tick);
      if (stateRef.current.paused || document.hidden) {
        last = now;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      px += (targetPx - px) * 0.08;
      py += (targetPy - py) * 0.08;

      const maxFontW = (width * 0.92) / (Math.max(1, activeTier.cols) * glyphAspect);
      const maxFontH = (height * 0.92) / Math.max(1, activeTier.rows);
      const fontSize = Math.max(4.5, Math.min(maxFontW, maxFontH));
      const cellW = fontSize * glyphAspect;
      const cellH = fontSize;
      const ox = (width - activeTier.cols * cellW) * 0.5;
      const oy = (height - activeTier.rows * cellH) * 0.5;

      const radiusSq = 40 * 40;
      for (let i = 0; i < particles.length; i++) {
        const pt = particles[i];
        const bx = ox + (pt.c + 0.5) * cellW;
        const by = oy + (pt.r + 0.5) * cellH;
        const distX = bx + pt.dx - cursorX;
        const distY = by + pt.dy - cursorY;
        const d2 = distX * distX + distY * distY;
        if (d2 < radiusSq && d2 > 0.5) {
          const dist = Math.sqrt(d2);
          const force = (1 - dist / 40) * 200;
          pt.vx += (distX / dist) * force * dt;
          pt.vy += (distY / dist) * force * dt;
        }
        pt.vx += -pt.dx * 36 * dt;
        pt.vy += -pt.dy * 36 * dt;
        pt.vx *= Math.pow(0.08, dt);
        pt.vy *= Math.pow(0.08, dt);
        pt.dx = Math.max(-14, Math.min(14, pt.dx + pt.vx * dt));
        pt.dy = Math.max(-14, Math.min(14, pt.dy + pt.vy * dt));
      }

      drawGrid(
        ctx, particles, width, height, activeTier.cols, activeTier.rows,
        now * 0.001, stateRef.current.progress, stateRef.current.hovered,
        px, py, false, grid.id, glyphAspect
      );
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      parent.removeEventListener('pointermove', onPointerMove);
      parent.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', measureAndSetup);
    };
  }, [grid, reducedMotion]);

  return <canvas ref={canvasRef} className={`ascii-emblem-canvas ${className}`} aria-hidden="true" />;
}
