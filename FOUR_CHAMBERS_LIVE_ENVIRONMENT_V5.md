# Four Chambers — Live Environment / Scroll Motion V5

This revision builds on **Four Chambers — Interactive Redesign**. It modifies only the four-chapter methodology rendering and its standalone interactive artifacts.

## Implemented

- Scroll-scrubbed **entrance and exit** for each chapter's content. Scrolling upward reverses the same transforms, rather than restarting a timed animation.
- Reuses the existing reversible falling-letter headings and scroll entrance on editorial paragraphs.
- Adds scroll-driven entrance to each project-specific technical record panel (`ProjectSpecDrawer`), with chapter-level exit choreography.
- Adds `ChamberEnvironment.jsx`: four individually composed, layered architectural rooms with black metal recesses, crimson fixtures, perspective floor joints, reflected light, restrained drifting dust, haze and architectural engravings.
- An inexpensive shared metal-grain texture (`public/textures/chamber-metal-grain.webp`) improves surface detail.
- Adds small independent live highlights to the Investigator's Lens, Mechanical Relay, Forged Core, and Verification Instrument. The existing click/tap interactions remain unchanged.
- Offscreen/inactive decorative animations are paused. Prefers-reduced-motion disables decorative movement, and mobile/tablet continue using native horizontal scroll-snap rather than desktop scroll pinning.

## Technical boundaries

These are performance-conscious **2.5D DOM/SVG/CSS effects**, not full physically simulated 3D rooms or volumetric smoke. No new WebGL Canvas, physics runtime or animation dependency was added. Photorealistic cinematic lighting would require actual environmental geometry/texturing and browser performance profiling.

## Validation

- TypeScript compiler parser checked all 49 source `.js` and `.jsx` files for syntax errors (pass).
- Full `npm ci` did not complete in the current execution environment, so a Vite production build and interactive browser test could not be confirmed here.

## Run locally (Windows PowerShell)

```powershell
npm.cmd ci
npm.cmd run dev
npm.cmd run build
```

Inspect desktop scroll **forward and backward** through all four chapters. Verify that technical records and letter assembly reverse correctly, the objects remain selectable, the native scroll-snap mode works at mobile widths, and the new background stays behind the readable content.

## Changed files

- `src/components/forge/ExecutionOperation.jsx`
- `src/components/forge/ChamberEnvironment.jsx` (new)
- `src/components/forge/forge.css`
- `src/components/forge/InvestigatorLensAsset.jsx`
- `src/components/forge/MechanicalRelayAsset.jsx`
- `src/components/forge/ForgedCoreAsset.jsx`
- `src/components/forge/VerificationInstrumentAsset.jsx`
- `public/textures/chamber-metal-grain.webp` (new)
