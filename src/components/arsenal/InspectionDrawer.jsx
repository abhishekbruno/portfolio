import React, { useEffect, useRef } from 'react';
import { ArrowUpRight, ExternalLink, FolderGit2, GitBranch, ShieldCheck, X } from 'lucide-react';
import { SkillEmblemInsignia, ToolEmblemIcon } from './ArsenalIcons';
import { ARSENAL_TOOLS, WORKFLOW_CONCEPTS, resolveRelatedProjects } from './arsenalTools';
import { ARSENAL_SKILLS } from './arsenalSkills';
import { getConnectionsForItem } from './arsenalRelationships';

/**
 * InspectionDrawer — Block 10 Contained architectural equipment dossier panel.
 * Desktop: Fixed right-hand panel (360-440px width) with zero wall layout reflow.
 * Mobile: Full-width bottom sheet.
 * Preserves scroll position strictly; supports Escape dismissal, click-outside dismissal,
 * and keyboard focus return without page jumping.
 */
export default function InspectionDrawer({
  selection, // { item, kind: 'tool' | 'skill' | 'concept' } | null
  triggerRef,
  onSelectItem,
  onClose,
}) {
  const drawerRef = useRef(null);
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (!selection) return undefined;

    // Move focus gently into the drawer without altering scroll offset
    const frameId = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    });

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose?.();
      }
    };

    const handlePointerDown = (e) => {
      if (!drawerRef.current || drawerRef.current.contains(e.target)) return;
      // Clicking another armory mount directly switches content instead of closing
      if (
        e.target.closest?.(
          '.ae-mount, .ae-intel-box, .ae-unreal-bench, .ae-concept-slip, .ae-skill-plaque, .ae-preview-cradle, .ae-nav-pill'
        )
      ) {
        return;
      }
      onClose?.();
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [selection, onClose]);

  const handleClose = () => {
    const returnEl = triggerRef?.current;
    onClose?.();
    if (returnEl && typeof returnEl.focus === 'function') {
      window.requestAnimationFrame(() => {
        returnEl.focus({ preventScroll: true });
      });
    }
  };

  if (!selection?.item) return null;

  const { item, kind } = selection;
  const isSkill = kind === 'skill';
  const isConcept = kind === 'concept';

  const relatedProjects = resolveRelatedProjects(item.relatedProjectIds);
  const connections = getConnectionsForItem(item);

  // Associated discipline links for tools, or tool links for skills/concepts
  const linkedSkills = !isSkill
    ? ARSENAL_SKILLS.filter((s) => s.relatedToolIds?.includes(item.id))
    : [];

  const linkedTools =
    item.relatedToolIds?.length > 0
      ? item.relatedToolIds
          .map((id) => ARSENAL_TOOLS.find((t) => t.id === id))
          .filter(Boolean)
      : [];

  const resolveNode = (id) =>
    ARSENAL_TOOLS.find((t) => t.id === id) ||
    WORKFLOW_CONCEPTS.find((c) => c.id === id) ||
    ARSENAL_SKILLS.find((s) => s.id === id) ||
    null;

  const handleSwitchNode = (nodeId) => {
    const toolMatch = ARSENAL_TOOLS.find((t) => t.id === nodeId);
    if (toolMatch) {
      onSelectItem?.(toolMatch, 'tool');
      return;
    }
    const conceptMatch = WORKFLOW_CONCEPTS.find((c) => c.id === nodeId);
    if (conceptMatch) {
      onSelectItem?.(conceptMatch, 'concept');
      return;
    }
    const skillMatch = ARSENAL_SKILLS.find((s) => s.id === nodeId);
    if (skillMatch) {
      onSelectItem?.(skillMatch, 'skill');
    }
  };

  return (
    <aside
      ref={drawerRef}
      className="ae-drawer"
      role="dialog"
      aria-modal="false"
      aria-label={`Inspection dossier for ${item.name}`}
    >
      <div className="ae-drawer-crimson-bar" aria-hidden="true" />

      <div className="ae-drawer-head">
        <div className="ae-drawer-identity">
          <div className="ae-drawer-emblem">
            {isSkill ? (
              <SkillEmblemInsignia icon={item.icon} className="w-7 h-7 text-[#E8DFD3]" />
            ) : isConcept ? (
              <GitBranch className="w-6 h-6 text-[#C41E37]" aria-hidden="true" />
            ) : (
              <ToolEmblemIcon icon={item.icon} className="w-8 h-8" />
            )}
          </div>

          <div className="min-w-0">
            <span className="ae-drawer-kicker">
              {isSkill
                ? `DISCIPLINE ${item.num} // ${item.tag}`
                : isConcept
                  ? `${item.num} // WORKFLOW CONCEPT`
                  : item.classification || item.category}
            </span>
            <h4 className="ae-drawer-title">{item.name}</h4>
          </div>
        </div>

        <button
          ref={closeBtnRef}
          type="button"
          onClick={handleClose}
          className="ae-drawer-close"
          aria-label={`Close inspection dossier for ${item.name}`}
        >
          <span>CLOSE [ESC]</span>
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <div className="ae-drawer-scroll">
        {/* Core Purpose */}
        <section className="ae-drawer-section">
          <h5 className="ae-drawer-section-label">CORE PURPOSE</h5>
          <p className="ae-drawer-copy">
            {isSkill || isConcept ? item.summary : item.purpose}
          </p>
        </section>

        {/* Verified Personal Usage / Portfolio Evidence */}
        <section className="ae-drawer-section">
          <h5 className="ae-drawer-section-label">
            <ShieldCheck className="w-3.5 h-3.5 text-[#c9a776]" aria-hidden="true" />
            <span>
              {isSkill ? 'VERIFIED PORTFOLIO EVIDENCE' : 'PORTFOLIO USAGE & STATUS'}
            </span>
          </h5>
          <p className="ae-drawer-copy">
            {isSkill ? item.evidence : item.usage}
          </p>
        </section>

        {/* Evidence Thread Connections */}
        {connections.length > 0 && (
          <section className="ae-drawer-section">
            <h5 className="ae-drawer-section-label">
              <GitBranch className="w-3.5 h-3.5 text-[#C41E37]" aria-hidden="true" />
              <span>EVIDENCE RELATIONSHIPS ({connections.length})</span>
            </h5>
            <div className="ae-drawer-edge-list">
              {connections.map((rel) => {
                const peerId = rel.sourceId === item.id ? rel.targetId : rel.sourceId;
                const peerNode = resolveNode(peerId);
                return (
                  <div key={rel.id} className="ae-drawer-edge-card">
                    <div className="ae-drawer-edge-top">
                      <span className="ae-drawer-edge-type">{rel.relationshipType}</span>
                      {peerNode && (
                        <button
                          type="button"
                          onClick={() => handleSwitchNode(peerNode.id)}
                          className="ae-drawer-peer-btn"
                        >
                          <span>-&gt; {peerNode.name}</span>
                          <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                    <p className="ae-drawer-edge-explain">{rel.explanation}</p>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Linked Instruments or Disciplines */}
        {(linkedTools.length > 0 || linkedSkills.length > 0) && (
          <section className="ae-drawer-section">
            <h5 className="ae-drawer-section-label">
              {isSkill || isConcept ? 'ASSOCIATED INSTRUMENTS' : 'RELATED ENGINEERING DISCIPLINES'}
            </h5>
            <div className="ae-drawer-chips">
              {linkedTools.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onSelectItem?.(t, 'tool')}
                  className="ae-drawer-chip"
                >
                  <ToolEmblemIcon icon={t.icon} className="w-4 h-4" />
                  <span>{t.shortName || t.name}</span>
                </button>
              ))}
              {linkedSkills.map((sk) => (
                <button
                  key={sk.id}
                  type="button"
                  onClick={() => onSelectItem?.(sk, 'skill')}
                  className="ae-drawer-chip"
                >
                  <span className="ae-drawer-chip-num">{sk.num}</span>
                  <span>{sk.name}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Related Repositories / Portfolio Projects */}
        <section className="ae-drawer-section">
          <h5 className="ae-drawer-section-label">
            <FolderGit2 className="w-3.5 h-3.5 text-[#C41E37]" aria-hidden="true" />
            <span>RELATED PORTFOLIO SYSTEMS ({relatedProjects.length})</span>
          </h5>

          {relatedProjects.length > 0 ? (
            <div className="ae-drawer-projects">
              {relatedProjects.map((proj) => (
                <div key={proj.id} className="ae-drawer-project-item">
                  <div className="ae-drawer-project-meta">
                    <span className="ae-drawer-project-title">{proj.title}</span>
                    {proj.tagline && (
                      <span className="ae-drawer-project-tag">{proj.tagline}</span>
                    )}
                  </div>
                  {proj.githubUrl ? (
                    <a
                      href={proj.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ae-drawer-project-link"
                      aria-label={`Open GitHub repository for ${proj.title}`}
                    >
                      <span>REPO</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  ) : (
                    <a
                      href="#projects"
                      onClick={handleClose}
                      className="ae-drawer-project-link"
                    >
                      <span>PORTFOLIO</span>
                    </a>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="ae-drawer-muted-note">
              Approved stack configuration entry; no dedicated project repository is attributed directly to this item yet.
            </p>
          )}
        </section>

        {/* Official Reference Link */}
        {!isSkill && !isConcept && item.officialUrl && (
          <div className="ae-drawer-footer-link">
            <a
              href={item.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ae-drawer-official-btn"
            >
              <span>OFFICIAL DOCUMENTATION</span>
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        )}
      </div>
    </aside>
  );
}
