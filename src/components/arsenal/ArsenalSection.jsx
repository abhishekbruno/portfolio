import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import ArsenalAtmosphere from './ArsenalAtmosphere';
import ArsenalEntrance from './ArsenalEntrance';
import ArmoryNavRail from './ArmoryNavRail';
import EliteFiveWall from './EliteFiveWall';
import DevelopmentRack from './DevelopmentRack';
import IntelligenceDivision from './IntelligenceDivision';
import CreativeWorkshop from './CreativeWorkshop';
import OperationsVault from './OperationsVault';
import EngineeringDisciplines from './EngineeringDisciplines';
import InspectionDrawer from './InspectionDrawer';
import { ARMORY_BAYS } from './arsenalTools';
import { getConnectionsForItem } from './arsenalRelationships';
import { ARSENAL_SKILLS } from './arsenalSkills';
import './arsenal.css';

/**
 * ArsenalSection — "THE CONTINENTAL — ENGINEERING ARMORY"
 * Continuous 12-column full-width vertically scrolling gallery uniting architectural
 * equipment bays with a red-thread investigation wall grounded in `portfolio.js`.
 */
export default function ArsenalSection() {
  const sectionRef = useRef(null);
  const triggerRef = useRef(null);
  const shouldReduceMotion = Boolean(useReducedMotion());

  const [selection, setSelection] = useState(null); // { item, kind: 'tool' | 'skill' | 'concept' }
  const [hoveredId, setHoveredId] = useState(null);
  const [activeBay, setActiveBay] = useState('entrance');

  // Offscreen CSS animation pause + active bay indicator without heavy scroll state loops
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof window === 'undefined') return undefined;

    let inView = false;
    const syncPaused = () => {
      el.classList.toggle('is-offscreen', !inView || document.hidden);
    };
    syncPaused();
    document.addEventListener('visibilitychange', syncPaused);

    let rootObserver = null;
    let bayObserver = null;

    if (typeof IntersectionObserver !== 'undefined') {
      rootObserver = new IntersectionObserver(
        ([entry]) => {
          inView = Boolean(entry?.isIntersecting);
          syncPaused();
        },
        { rootMargin: '120px 0px', threshold: 0.01 }
      );
      rootObserver.observe(el);

      bayObserver = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
          if (visible?.target?.dataset?.armoryBay) {
            setActiveBay(visible.target.dataset.armoryBay);
          }
        },
        { rootMargin: '-24% 0px -56% 0px', threshold: [0.05, 0.25, 0.5] }
      );

      ARMORY_BAYS.forEach((bay) => {
        const node = document.getElementById(bay.anchorId);
        if (node) {
          node.dataset.armoryBay = bay.id;
          bayObserver.observe(node);
        }
      });
    } else {
      inView = true;
      syncPaused();
    }

    return () => {
      if (rootObserver) rootObserver.disconnect();
      if (bayObserver) bayObserver.disconnect();
      document.removeEventListener('visibilitychange', syncPaused);
    };
  }, []);

  const handleSelectItem = useCallback((item, kind) => {
    if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
      triggerRef.current = document.activeElement;
    }
    setSelection({ item, kind });
  }, []);

  const handleCloseSelection = useCallback(() => {
    setSelection(null);
  }, []);

  const scrollToBayId = useCallback(
    (anchorId, bayId) => {
      const target = document.getElementById(anchorId);
      if (target) {
        target.scrollIntoView({
          behavior: shouldReduceMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      }
      if (bayId) setActiveBay(bayId);
    },
    [shouldReduceMotion]
  );

  const handleEnterArmory = useCallback(() => {
    scrollToBayId('arsenal-bay-elite', 'elite');
  }, [scrollToBayId]);

  const handleViewDisciplines = useCallback(() => {
    scrollToBayId('arsenal-bay-disciplines', 'disciplines');
  }, [scrollToBayId]);

  const handleJumpToBay = useCallback(
    (bay) => {
      scrollToBayId(bay.anchorId, bay.id);
    },
    [scrollToBayId]
  );

  // Active item & connected IDs for subtle red-thread & companion illumination
  const activeItem = selection?.item || null;
  const activeThreadId = hoveredId || activeItem?.id || null;

  const connectedIds = useMemo(() => {
    const ids = new Set();
    if (!activeItem) {
      if (hoveredId) {
        const hoverItem = { id: hoveredId };
        getConnectionsForItem(hoverItem).forEach((rel) => {
          ids.add(rel.sourceId);
          ids.add(rel.targetId);
        });
      }
      return ids;
    }

    getConnectionsForItem(activeItem).forEach((rel) => {
      ids.add(rel.sourceId);
      ids.add(rel.targetId);
    });

    if (selection.kind === 'tool') {
      ARSENAL_SKILLS.forEach((sk) => {
        if (sk.relatedToolIds?.includes(activeItem.id)) {
          ids.add(sk.id);
        }
      });
    } else if (activeItem.relatedToolIds?.length) {
      activeItem.relatedToolIds.forEach((id) => ids.add(id));
    }

    ids.delete(activeItem.id);
    return ids;
  }, [activeItem, selection, hoveredId]);

  const handlePortfolioLink = useCallback(
    (e, id) => {
      e.preventDefault();
      scrollToBayId(id, null);
    },
    [scrollToBayId]
  );

  return (
    <section
      ref={sectionRef}
      id="continental-arsenal"
      className="ae-section"
      aria-label="The Continental — Engineering Armory & Investigation Wall"
    >
      <ArsenalAtmosphere />

      <div className="ae-container">
        {/* BLOCK 01 — ENTRANCE ROOM VIEW */}
        <ArsenalEntrance
          reducedMotion={shouldReduceMotion}
          onEnterArmory={handleEnterArmory}
          onViewDisciplines={handleViewDisciplines}
          onSelectTool={handleSelectItem}
        />

        {/* SLIM STICKY ARMORY NAVIGATION STRIP */}
        <ArmoryNavRail activeBay={activeBay} onJumpToBay={handleJumpToBay} />

        {/* CONTINUOUS VERTICALLY SCROLLING ARCHITECTURAL BAYS */}
        <div className="ae-gallery-stream">
          {/* BLOCK 02 / BAY 01 — THE ELITE FIVE */}
          <EliteFiveWall
            reducedMotion={shouldReduceMotion}
            selectedId={activeItem?.id || null}
            activeThreadId={activeThreadId}
            connectedIds={connectedIds}
            onSelectItem={handleSelectItem}
            onHoverId={setHoveredId}
          />

          {/* BLOCK 03 / BAY 02 — THE DEVELOPMENT ARMORY */}
          <DevelopmentRack
            reducedMotion={shouldReduceMotion}
            selectedId={activeItem?.id || null}
            connectedIds={connectedIds}
            onSelectItem={handleSelectItem}
            onHoverId={setHoveredId}
          />

          {/* BLOCK 04 / BAY 03 — THE INTELLIGENCE DIVISION */}
          <IntelligenceDivision
            reducedMotion={shouldReduceMotion}
            selectedId={activeItem?.id || null}
            activeThreadId={activeThreadId}
            connectedIds={connectedIds}
            onSelectItem={handleSelectItem}
            onHoverId={setHoveredId}
          />

          {/* BLOCK 05 / BAY 04 — THE CREATIVE WORKSHOP */}
          <CreativeWorkshop
            reducedMotion={shouldReduceMotion}
            selectedId={activeItem?.id || null}
            connectedIds={connectedIds}
            onSelectItem={handleSelectItem}
            onHoverId={setHoveredId}
          />

          {/* BLOCK 06 / BAY 05 — THE OPERATIONS VAULT */}
          <OperationsVault
            reducedMotion={shouldReduceMotion}
            selectedId={activeItem?.id || null}
            connectedIds={connectedIds}
            onSelectItem={handleSelectItem}
            onHoverId={setHoveredId}
          />

          {/* BLOCK 07 / BAY 06 — ENGINEERING DISCIPLINES */}
          <EngineeringDisciplines
            reducedMotion={shouldReduceMotion}
            selectedId={activeItem?.id || null}
            connectedIds={connectedIds}
            onSelectItem={handleSelectItem}
            onHoverId={setHoveredId}
          />
        </div>

        {/* BOTTOM PORTFOLIO TRANSITION FOOTER */}
        <footer className="ae-armory-footer">
          <div>
            <span className="ae-footer-kicker">FROM INSTRUMENTS TO DEPLOYED SYSTEMS</span>
            <p className="ae-footer-copy">
              Every instrument, workflow record, and engineering qualification maps directly to the systems documented below.
            </p>
          </div>

          <div className="ae-footer-ctas">
            <a
              href="#projects"
              onClick={(e) => handlePortfolioLink(e, 'projects')}
              className="btn-noir-primary interactive-target"
            >
              <span>EXPLORE MY PROJECTS</span>
              <ArrowRight className="w-4 h-4 ml-1" aria-hidden="true" />
            </a>

            <a
              href="#skills"
              onClick={(e) => handlePortfolioLink(e, 'skills')}
              className="btn-noir-secondary interactive-target"
            >
              <span>TECHNICAL MATRIX</span>
            </a>
          </div>
        </footer>
      </div>

      {/* BLOCK 10 — NON-REFLOWING INSPECTION DOSSIER OVERLAY */}
      <InspectionDrawer
        selection={selection}
        triggerRef={triggerRef}
        onSelectItem={handleSelectItem}
        onClose={handleCloseSelection}
      />
    </section>
  );
}
