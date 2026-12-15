export const GYROSCOPE_PARTS = [
  {
    id: 'schema',
    num: '01',
    name: 'SCHEMA GENERATION',
    shortName: 'SCHEMA GEN',
    glyph: 'layers',
    code: 'json_schema.build()',
    targetBeltPitch: 0.22,
    detail:
      'Generates strict JSON Schema definitions for every MCP tool signature before runtime registration.',
  },
  {
    id: 'harness',
    num: '02',
    name: 'TEST HARNESS',
    shortName: 'TEST HARNESS',
    glyph: 'code',
    code: 'assert_mcp_io()',
    targetBeltPitch: 0.16,
    detail:
      'Runs automated contract assertions against tool inputs and outputs to catch schema drift early.',
  },
  {
    id: 'cli',
    num: '03',
    name: 'CLI PACKAGING',
    shortName: 'CLI PACKAGING',
    glyph: 'cube',
    code: 'bundle.connector()',
    targetBeltPitch: 0.24,
    detail:
      'Packages validated MCP connectors into reproducible, standalone CLI-ready bundles.',
  },
  {
    id: 'connector',
    num: '04',
    name: 'SECURE CONNECTOR',
    shortName: 'SECURE CONNECTOR',
    glyph: 'shield',
    code: 'FAST_MCP v1.0',
    targetBeltPitch: 0.28,
    detail:
      'Verified Model Context Protocol connector ready to link AI agents with external APIs.',
  },
  {
    id: 'core',
    num: '05',
    name: 'FASTMCP CORE',
    shortName: 'FASTMCP CORE',
    glyph: 'bolt',
    code: '@mcp.tool() -> verify()',
    targetBeltPitch: 0.24,
    detail:
      'Central asynchronous execution harness hosting typed tool handlers with defensive error boundaries.',
  },
];
