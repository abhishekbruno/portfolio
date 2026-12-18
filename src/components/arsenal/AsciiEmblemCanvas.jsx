import React, { useEffect, useRef } from 'react';

/**
 * AsciiEmblemCanvas — True Volumetric Multi-Layer Typographic ASCII Artwork Renderer.
 *
 * Renders ONLY individually recognizable monospaced typographic characters
 * sampled from Unreal Engine 5.8 luminance/depth source passes (`asciiLogoGrids.js`).
 * Features:
 *   - 4 spatial depth layers (background echo, shadow, primary, highlight)
 *   - Restrained cursor parallax displacement between layers
 *   - Per-character spring physics (displacement, velocity, elastic reconstruction, damping)
 *   - Logo-specific reversible assembly choreography driven by scroll progress (0..1)
 *   - Automatic offscreen & visibility suspension + reduced-motion static ASCII fallback
 */
const LAYER_OFFSETS = [-1.6, -0.5, 0.35, 1.0];

function drawAsciiGrid(ctx, particles, w, h, cols, rows, time, progress, hovered, px, py, reduced, id) {
  ctx.clearRect(0, 0, w, h);

  const cellW = (w * 0.9) / Math.max(1, cols);
  const cellH = (h * 0.88) / Math.max(1, rows);
  const ox = (w - cellW * cols) * 0.5;
  const oy = (h - cellH * rows) * 0.5;
  const fontSize = Math.max(8, Math.min(cellH * 0.94, cellW * 1.48));
  ctx.font = `600 ${fontSize.toFixed(1)}px "IBM Plex Mono", "JetBrains Mono", Consolas, monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const ease = (v) => {
    const c = Math.max(0, Math.min(1, v));
    return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
  };
  const ep = reduced ? 1 : ease(progress);
  const scanPhase = (time * 0.35) % 1;

  for (let i = 0; i < particles.length; i++) {
    const pt = particles[i];
    const baseX = ox + (pt.c + 0.5) * cellW;
    const baseY = oy + (pt.r + 0.5) * cellH;

    // Logo-specific reversible assembly displacement from scroll progress
    let ax = 0;
    let ay = 0;
    let alphaMul = ep;
    if (ep < 0.999) {
      const inv = 1 - ep;
      if (id === 'python') {
        // Two opposing character streams interlock horizontally
        ax = (pt.s === 0 ? -1 : 1) * inv * w * 0.42;
        ay = Math.sin(pt.c * 0.4 + pt.r * 0.25) * inv * 18;
      } else if (id === 'github') {
        // Circular field contracts inward revealing Octocat
        const dx = baseX - w * 0.5;
        const dy = baseY - h * 0.5;
        ax = dx * inv * 0.85;
        ay = dy * inv * 0.85;
      } else if (id === 'unreal') {
        // Characters rotate around center before settling
        const dx = baseX - w * 0.5;
        const dy = baseY - h * 0.5;
        const ang = inv * Math.PI * 0.85;
        const ca = Math.cos(ang);
        const sa = Math.sin(ang);
        ax = (dx * ca - dy * sa) - dx;
        ay = (dx * sa + dy * ca) - dy;
      } else if (id === 'fastapi') {
        // Diagonal character pulse travels through lightning bolt
        const diag = (pt.c / cols + pt.r / rows) * 0.5;
        const localP = Math.max(0, Math.min(1, (progress * 1.4 - diag * 0.55)));
        alphaMul = localP;
        ax = (1 - localP) * 34;
        ay = -(1 - localP) * 42;
      } else if (id === 'docker') {
        // Container modules (s === 1) settle sequentially above whale silhouette (s === 0)
        if (pt.s === 1) {
          const st = Math.max(0, Math.min(1, progress * 1.45 - 0.28 - (pt.c / cols) * 0.18));
          ay = -(1 - st) * h * 0.45;
          alphaMul = st;
        } else {
          ay = inv * 24;
        }
      }
    }

    const depthFactor = LAYER_OFFSETS[pt.d] || 0;
    const x = baseX + ax + pt.dx + px * depthFactor * 6.5;
    const y = baseY + ay + pt.dy + py * depthFactor * 4.5;

    // Subtle background depth echo character for volumetric terminal suspension
    if (pt.d >= 2 && !reduced && alphaMul > 0.35) {
      ctx.fillStyle = `rgba(119, 113, 111, ${(0.16 * alphaMul).toFixed(3)})`;
      ctx.fillText(pt.g, baseX + ax - px * 4.2 + 2.2, baseY + ay - py * 3.0 + 2.2);
    }

    // Restrained traveling scanline sheen across assembled glyphs
    const scanDist = Math.abs(pt.r / Math.max(1, rows) - scanPhase);
    const scanBoost = !reduced && scanDist < 0.09 ? (1 - scanDist / 0.09) * 0.32 : 0;
    const hoverBoost = hovered ? 0.24 : 0;

    if (pt.d === 3 || (scanBoost > 0.2 && pt.l > 0.5)) {
      ctx.fillStyle = hovered
        ? `rgba(245, 240, 232, ${Math.min(1, (0.95 + hoverBoost) * alphaMul).toFixed(3)})`
        : `rgba(245, 240, 232, ${Math.min(1, (0.86 + scanBoost) * alphaMul).toFixed(3)})`;
    } else if (pt.d === 2) {
      const crimsonHit = hovered && pt.l < 0.65 && (pt.c + pt.r) % 7 === 0;
      ctx.fillStyle = crimsonHit
        ? `rgba(218, 66, 82, ${Math.min(1, 0.92 * alphaMul).toFixed(3)})`
        : `rgba(222, 217, 210, ${Math.min(1, (0.76 + scanBoost + hoverBoost) * alphaMul).toFixed(3)})`;
    } else {
      ctx.fillStyle = hovered
        ? `rgba(198, 92, 102, ${Math.min(1, 0.72 * alphaMul).toFixed(3)})`
        : `rgba(138, 128, 124, ${Math.min(1, (0.58 + scanBoost * 0.6) * alphaMul).toFixed(3)})`;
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
    if (!canvas || !grid?.cells?.length || typeof window === 'undefined') return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const particles = grid.cells.map((cell) => ({
      ...cell,
      dx: 0,
      dy: 0,
      vx: 0,
      vy: 0,
    }));

    let width = 320;
    let height = 220;
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      width = Math.max(180, Math.round(r.width || 320));
      height = Math.max(130, Math.round(r.height || 220));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    if (reducedMotion) {
      drawAsciiGrid(ctx, particles, width, height, grid.cols, grid.rows, 0, 1, false, 0, 0, true, grid.id);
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
    window.addEventListener('resize', resize, { passive: true });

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

      const cellW = (width * 0.9) / Math.max(1, grid.cols);
      const cellH = (height * 0.88) / Math.max(1, grid.rows);
      const ox = (width - cellW * grid.cols) * 0.5;
      const oy = (height - cellH * grid.rows) * 0.5;

      // Lightweight spring physics: repulsion near cursor + elastic return + damping
      const radiusSq = 46 * 46;
      for (let i = 0; i < particles.length; i++) {
        const pt = particles[i];
        const bx = ox + (pt.c + 0.5) * cellW;
        const by = oy + (pt.r + 0.5) * cellH;
        const distX = bx + pt.dx - cursorX;
        const distY = by + pt.dy - cursorY;
        const d2 = distX * distX + distY * distY;
        if (d2 < radiusSq && d2 > 0.5) {
          const dist = Math.sqrt(d2);
          const force = (1 - dist / 46) * 240;
          pt.vx += (distX / dist) * force * dt;
          pt.vy += (distY / dist) * force * dt;
        }
        // Spring return toward resting cell position
        pt.vx += -pt.dx * 34 * dt;
        pt.vy += -pt.dy * 34 * dt;
        pt.vx *= Math.pow(0.08, dt);
        pt.vy *= Math.pow(0.08, dt);
        pt.dx = Math.max(-18, Math.min(18, pt.dx + pt.vx * dt));
        pt.dy = Math.max(-18, Math.min(18, pt.dy + pt.vy * dt));
      }

      drawAsciiGrid(
        ctx, particles, width, height, grid.cols, grid.rows,
        now * 0.001, stateRef.current.progress, stateRef.current.hovered,
        px, py, false, grid.id
      );
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      parent.removeEventListener('pointermove', onPointerMove);
      parent.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', resize);
    };
  }, [grid, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      className={`ascii-emblem-canvas ${className}`}
      aria-hidden="true"
    />
  );
}
