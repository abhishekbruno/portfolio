import React, { useLayoutEffect, useState } from 'react';

/**
 * EvidenceThread — Corridor-routed red investigation thread overlay.
 * Resolves exact coordinates from rendered mechanical brass pin anchors (`sourcePin` / `targetPin`
 * or fallback `sourceId` / `targetId`), applies gentle physical catenary sag & subtle damped
 * tension tightening when a connected exhibit is active/hovered, and recalculates on resize.
 */
export default function EvidenceThread({
  containerRef,
  edges = [],
  activeId = null,
}) {
  const [segments, setSegments] = useState([]);

  useLayoutEffect(() => {
    const container = containerRef?.current;
    if (!container || typeof window === 'undefined' || !edges.length) {
      setSegments([]);
      return undefined;
    }

    let rafId = null;

    const measure = () => {
      rafId = null;
      const rootRect = container.getBoundingClientRect();
      // On narrow mobile screens, simplify / suppress multi-column diagonal cords
      if (rootRect.width < 768 || rootRect.height < 40) {
        setSegments([]);
        return;
      }

      const nextSegments = [];
      for (const edge of edges) {
        const srcSelector = `[data-pin-id="${edge.sourcePin || edge.sourceId}"]`;
        const dstSelector = `[data-pin-id="${edge.targetPin || edge.targetId}"]`;
        const srcPin = container.querySelector(srcSelector);
        const dstPin = container.querySelector(dstSelector);
        if (!srcPin || !dstPin) continue;

        const sr = srcPin.getBoundingClientRect();
        const dr = dstPin.getBoundingClientRect();
        const x1 = sr.left + sr.width / 2 - rootRect.left;
        const y1 = sr.top + sr.height / 2 - rootRect.top;
        const x2 = dr.left + dr.width / 2 - rootRect.left;
        const y2 = dr.top + dr.height / 2 - rootRect.top;

        const dist = Math.hypot(x2 - x1, y2 - y1);
        const sagIdle = Math.min(34, Math.max(10, dist * 0.11));
        const sagTaut = Math.max(6, sagIdle * 0.62);

        nextSegments.push({
          ...edge,
          x1,
          y1,
          x2,
          y2,
          sagIdle,
          sagTaut,
        });
      }

      setSegments(nextSegments);
    };

    const scheduleMeasure = () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(measure);
    };

    scheduleMeasure();

    let ro = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(scheduleMeasure);
      ro.observe(container);
    }
    window.addEventListener('resize', scheduleMeasure);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (ro) ro.disconnect();
      window.removeEventListener('resize', scheduleMeasure);
    };
  }, [containerRef, edges]);

  if (!segments.length) return null;

  return (
    <svg className="ae-thread-overlay" aria-hidden="true">
      {segments.map((seg) => {
        const isLit =
          Boolean(activeId) &&
          (seg.sourceId === activeId || seg.targetId === activeId);

        const sag = isLit ? seg.sagTaut : seg.sagIdle;
        const cx = (seg.x1 + seg.x2) / 2;
        const cy = (seg.y1 + seg.y2) / 2 + sag;

        const d = `M ${seg.x1.toFixed(1)} ${seg.y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${seg.x2.toFixed(1)} ${seg.y2.toFixed(1)}`;
        const dShadow = `M ${(seg.x1 + 1.5).toFixed(1)} ${(seg.y1 + 3).toFixed(1)} Q ${(cx + 1.5).toFixed(1)} ${(cy + 4).toFixed(1)} ${(seg.x2 + 1.5).toFixed(1)} ${(seg.y2 + 3).toFixed(1)}`;

        return (
          <g
            key={seg.id}
            className={`ae-thread-group ${isLit ? 'is-lit' : ''}`}
          >
            <path d={dShadow} className="ae-thread-shadow" />
            <path d={d} className="ae-thread-cord" />
            <circle cx={seg.x1} cy={seg.y1} r={isLit ? 4.4 : 3.5} className="ae-thread-tack" />
            <circle cx={seg.x2} cy={seg.y2} r={isLit ? 4.4 : 3.5} className="ae-thread-tack" />
          </g>
        );
      })}
    </svg>
  );
}
