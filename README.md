# Abhishek Bruno — Developer Portfolio

A React portfolio showcasing software, automation, and AI integration projects. The interface combines a dark editorial layout, interactive Three.js elements, animated sections, and public GitHub repository data.

## Features

- Project cards and detailed project dialogs, driven by a central content file.
- Interactive 3D hero emblem and illustrated skills section.
- Public GitHub repository data with a bundled fallback when the API is unavailable.
- Responsive navigation, section progress, and theme controls.
- A contact interface with a native `mailto:` fallback.

## Stack

React, Vite, Tailwind CSS, Three.js, React Three Fiber, Framer Motion, and Lucide React. Exact dependency versions and available scripts are recorded in [package.json](package.json); [package-lock.json](package-lock.json) locks the installed dependency tree.

## Run locally

Install Git, Node.js compatible with the locked Vite dependencies, and npm.

```bash
git clone https://github.com/abhishekbruno/portfolio.git
cd portfolio
npm ci
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`.

## Check and build

```bash
npm run lint
npm run build
npm run preview
```

The production bundle is written to `dist/`. The preview command serves it locally; it does not publish the site. The repository currently has no `npm test` script.

## Project structure

| Path | Purpose |
| --- | --- |
| `src/data/portfolio.js` | Profile content, project records, skills, and timeline entries |
| `src/hooks/useGithubData.js` | Public GitHub API request and fallback repository data |
| `src/components/hero/` | Interactive emblem, lighting, and hero controls |
| `src/components/character/` | Illustrated character and motion controllers |
| `src/components/forge/` | Project presentation components |
| `src/components/skills/` | Skills scene and styling |
| `src/components/layout/` | Navigation, footer, and section transitions |
| `src/components/ui/` | Shared interface components |
| `src/sections/` | Hero, About, Skills, Projects, GitHub, Experience, and Contact sections |
| `public/models/` | Static 3D model assets |
| `src/index.css` | Shared styles and design tokens |

## Customize content

Edit [src/data/portfolio.js](src/data/portfolio.js) to update personal details, selected projects, skills, and timeline content. Keep project claims aligned with each repository's current implementation.

The fallback records in [src/hooks/useGithubData.js](src/hooks/useGithubData.js) are maintained separately. They are a snapshot, so counts and descriptions can become stale. The live request uses GitHub's unauthenticated public API; do not place a personal access token in browser code.

## Development notes

Design changes are documented in [P1_CHANGELOG.md](P1_CHANGELOG.md), [P2_CHANGELOG.md](P2_CHANGELOG.md), [P3_CHANGELOG.md](P3_CHANGELOG.md), and [THRONE_SKILLS_CHANGELOG.md](THRONE_SKILLS_CHANGELOG.md). Build and lint commands above are verification steps to run locally, not a claim that the current branch passes them.

## License

MIT © Abhishek Bruno.
