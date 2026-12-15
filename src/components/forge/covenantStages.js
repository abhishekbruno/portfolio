export const COVENANT_STAGES = [
  {
    id: 'reasoning',
    index: 'I',
    name: 'AI REASONING',
    role: 'MCP CLIENT / CODEX',
    boundaryTag: 'CLIENT INTENT → TYPED CONTRACT',
    points: '308,233 422,243 398,325 285,315',
    corners: [
      [308, 233],
      [422, 243],
      [398, 325],
      [285, 315],
    ],
    center: { x: 353, y: 279 },
    focusViewBox: '248 206 212 142',
    detail:
      'Originates structured tool calls and viewport state queries from the reasoning client toward the typed protocol boundary.',
  },
  {
    id: 'bridge',
    index: 'II',
    name: 'IPC SOCKET BRIDGE',
    role: 'TYPED JSON SCHEMA',
    boundaryTag: 'SCHEMA VALIDATION → DETERMINISTIC IPC',
    points: '449,245 562,256 540,338 426,327',
    corners: [
      [449, 245],
      [562, 256],
      [540, 338],
      [426, 327],
    ],
    center: { x: 494, y: 291 },
    focusViewBox: '388 218 212 142',
    detail:
      'Validates incoming JSON schemas against strict interface contracts and dispatches asynchronous IPC frames across process boundaries.',
  },
  {
    id: 'runtime',
    index: 'III',
    name: 'UNREAL RUNTIME',
    role: 'ACTORS / VIEWPORT',
    boundaryTag: 'IPC DISPATCH → MUTATION ACK',
    points: '591,259 711,270 688,354 567,342',
    corners: [
      [591, 259],
      [711, 270],
      [688, 354],
      [567, 342],
    ],
    center: { x: 639, y: 306 },
    focusViewBox: '532 232 214 142',
    detail:
      'Executes validated actor hierarchy mutations, viewport controls, and editor commands, returning structured ACK/RES frames.',
  },
];
