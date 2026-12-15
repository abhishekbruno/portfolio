# Four Chambers — Interactive Artifact Redesign

This package contains **actual code changes** to the supplied React/Vite portfolio (not a speculative prompt).

## What changed

The four existing methodology-stage interactive components have been replaced with individually designed SVG-based, cinematic **2.5D objects**:

| Stage | Interactive object | Meaning and controls |
| --- | --- | --- |
| 01 Identify the Problem | Engraved fractured-metal investigation plate with a movable optical inspection loupe | Select three faults: single-model drift, external data egress, local hardware limit. The loupe moves to the corresponding fracture and reveals the existing engineering explanation. |
| 02 Design the Architecture | One integrated mechanical relay with three gear assemblies, copper coils and a signal path | Inspect AI Reasoning, IPC Socket Bridge and Unreal Runtime; activate the relay to animate gears and a conceptual signal. |
| 03 Build the System | Exploded-view forged mechanical core | Inspect schema, test harness, CLI, FastMCP core, secure connector; assemble/disassemble the five independent modules. |
| 04 Validate the Result | Precision analog testing instrument with metal bezel, gauge needle, and molecular specimen chamber | Select ligand preparation, Vina docking, 1IEP RMSD check, refinement; the analog needle moves between conceptual checkpoints. |

The chapter layout, original descriptive content, project citations, scroll-driven title transitions, and bidirectional horizontal scrolling are retained. The new assets use HTML/SVG/CSS and React state; **no new WebGL Canvas, GLB files, or animation library** was introduced.

## Files changed

- `src/components/forge/InvestigatorLensAsset.jsx` — rewritten
- `src/components/forge/MechanicalRelayAsset.jsx` — rewritten
- `src/components/forge/ForgedCoreAsset.jsx` — rewritten
- `src/components/forge/VerificationInstrumentAsset.jsx` — rewritten
- `src/components/forge/forge.css` — appended object/interaction/responsive styling
- `src/components/forge/ExecutionVisuals.jsx` — removed unused legacy diagram imports and renderer
- Removed four unused former chart components: `InvestigationTableAsset.jsx`, `ProtocolRelayAsset.jsx`, `BuildAssemblyAsset.jsx`, `ValidationLoopAsset.jsx`

## How to run on Windows

1. Extract the ZIP into a **new project folder**, rather than overwriting your current working copy without a backup.
2. Open PowerShell in the extracted `protfolio` directory.
3. Run `npm.cmd ci` (or `npm.cmd install` if your local lockfile needs updates).
4. Run `npm.cmd run dev` and open the URL Vite prints.
5. Navigate to **About → From Concept to Execution**, and inspect all four chapters.
6. Run `npm.cmd run build` for the final Windows production validation.

## Verification and limitations

- Each of the four rewritten JSX components passed a TypeScript JSX syntax/transpilation check.
- All four components successfully rendered to React server-side static markup for visual verification.
- The supplied archive included Windows-installed dependencies. A full Vite production build **could not be completed in this Linux sandbox**, because the matching Linux native Rolldown binding was missing and dependency installation stalled. Do not treat this as evidence of a completed production build.
- The included preview images are **isolated static SVG renders**, not screenshots of the running full portfolio and not proof of active browser interactions.
- These are **interactive vector-based 2.5D illustrations**, not photorealistic sculpted Blender/GLB machines. The design uses layered geometry and motion without extra WebGL overhead. If film-level physically-based photorealism is required, separately modeled GLBs will be needed.
- Original homepage, AB coin, projects, skills, and navigation were left unchanged.

## Test checklist in the running site

- Navigate 01 → 02 → 03 → 04 and reverse with horizontal scroll.
- Check 01 selector moves the loupe and updates the engineering explanation.
- Check 02 relay activation makes gears turn and light move, then stops.
- Check 03 assemble/disassemble and component inspector.
- Check 04 dial changes as you select checkpoints, and the chapter's corresponding readout updates.
- Verify keyboard focus, mobile layout, reduced motion and console errors.
