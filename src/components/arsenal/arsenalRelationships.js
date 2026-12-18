/**
 * Explicit investigation relationships connecting Armory tools, workflow concepts,
 * engineering disciplines, and real portfolio projects.
 * Featured Wall (bay: 'elite') pin IDs map to perimeter mechanical anchor sockets
 * seated in open walnut corridors so cords never cross emblems or brass nameplates.
 */
export const ARSENAL_RELATIONSHIPS = [
  // Bay 01 — Featured Wall corridor-routed red investigation cords
  {
    id: 'rel-python-github',
    bay: 'elite',
    sourceId: 'python',
    targetId: 'github',
    sourcePin: 'python-r',
    targetPin: 'github-l',
    relationshipType: 'Core Runtime Across Repos',
    explanation: 'Python powers FORGE, SAKSHI, TRIAD, Smart Invoice Processor, Dockpipe, and engine automation repositories hosted on GitHub.',
    projectId: 'forge-ai-integration-platform',
  },
  {
    id: 'rel-python-fastapi',
    bay: 'elite',
    sourceId: 'python',
    targetId: 'fastapi',
    sourcePin: 'python-br',
    targetPin: 'fastapi-tl',
    relationshipType: 'Async Backend Service Stack',
    explanation: 'Python and FastAPI power typed REST APIs and extraction services across Smart Invoice Processor and SAKSHI.',
    projectId: 'smart-invoice-processor',
  },
  {
    id: 'rel-fastapi-github',
    bay: 'elite',
    sourceId: 'fastapi',
    targetId: 'github',
    sourcePin: 'fastapi-tr',
    targetPin: 'github-bl',
    relationshipType: 'Published API Services',
    explanation: 'FastAPI service codebases for Smart Invoice Processor and SAKSHI are versioned and published on GitHub.',
    projectId: 'sakshi',
  },
  {
    id: 'rel-github-unreal',
    bay: 'elite',
    sourceId: 'github',
    targetId: 'unreal',
    sourcePin: 'github-r',
    targetPin: 'unreal-l',
    relationshipType: 'Open-Source Engine Bridge Repo',
    explanation: 'Unreal Engine automation tooling (`unreal-codex-bridge`) is published as an open-source GitHub repository.',
    projectId: 'unreal-codex-bridge',
  },
  {
    id: 'rel-github-docker',
    bay: 'elite',
    sourceId: 'github',
    targetId: 'docker',
    sourcePin: 'github-br',
    targetPin: 'docker-tl',
    relationshipType: 'Portable Service Packaging Alignment',
    explanation: 'Container workflows pair with tracked GitHub repositories to isolate Python and backend runtime dependencies.',
    projectId: null,
  },
  {
    id: 'rel-fastapi-docker',
    bay: 'elite',
    sourceId: 'fastapi',
    targetId: 'docker',
    sourcePin: 'fastapi-r',
    targetPin: 'docker-l',
    relationshipType: 'Isolated API Container Runtime',
    explanation: 'Container packaging isolates FastAPI application workers and Python dependency trees across environments.',
    projectId: null,
  },
];

/**
 * Returns every documented relationship involving an inspected tool, workflow concept, or discipline.
 */
export function getConnectionsForItem(item) {
  if (!item) return [];

  const direct = ARSENAL_RELATIONSHIPS.filter(
    (rel) => rel.sourceId === item.id || rel.targetId === item.id
  );

  if (item.kind === 'skill' && item.relatedToolIds?.length) {
    const skillEdges = item.relatedToolIds.map((toolId) => ({
      id: `skill-${item.id}-${toolId}`,
      bay: 'disciplines',
      sourceId: item.id,
      targetId: toolId,
      relationshipType: 'Discipline Capability Link',
      explanation: `${item.name} draws directly on this instrument across documented portfolio builds.`,
      projectId: item.relatedProjectIds?.[0] || null,
    }));
    return [...direct, ...skillEdges];
  }

  return direct;
}
