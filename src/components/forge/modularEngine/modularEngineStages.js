export const MODULAR_ENGINE_MODULES = [
  {
    id: 'schema',
    num: '01',
    name: 'SCHEMA GENERATION',
    shortName: 'SCHEMA GEN',
    assembly: 'Cartridge_01_Schema',
    cartridgeIndex: 0,
    code: 'json_schema.build()',
    detail:
      'Cartridge 01 — Generates strict JSON Schema definitions for every MCP tool signature before runtime registration.',
  },
  {
    id: 'harness',
    num: '02',
    name: 'TEST HARNESS',
    shortName: 'TEST HARNESS',
    assembly: 'Cartridge_02_Harness',
    cartridgeIndex: 1,
    code: 'assert_mcp_io()',
    detail:
      'Cartridge 02 — Runs automated contract assertions against tool inputs and outputs to catch schema drift early.',
  },
  {
    id: 'cli',
    num: '03',
    name: 'CLI PACKAGING',
    shortName: 'CLI PACKAGING',
    assembly: 'Cartridge_03_CLI',
    cartridgeIndex: 2,
    code: 'bundle.connector()',
    detail:
      'Cartridge 03 — Packages validated MCP connectors into reproducible, standalone CLI-ready bundles.',
  },
  {
    id: 'connector',
    num: '04',
    name: 'SECURE CONNECTOR',
    shortName: 'SECURE CONNECTOR',
    assembly: 'Cartridge_04_Connector',
    cartridgeIndex: 3,
    code: 'FAST_MCP v1.0',
    detail:
      'Cartridge 04 — Verified Model Context Protocol connector ready to link AI agents with external APIs.',
  },
  {
    id: 'core',
    num: '05',
    name: 'FASTMCP CORE',
    shortName: 'FASTMCP CORE',
    assembly: 'CoreSpindle',
    cartridgeIndex: -1,
    code: '@mcp.tool() -> verify()',
    detail:
      'Crimson Processing Core — Central asynchronous execution harness hosting typed tool handlers with defensive error boundaries.',
  },
];
