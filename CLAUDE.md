# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # start Vite dev server (default port 5173, respects $PORT env var)
npm run build      # tsc + vite build
npm run lint       # eslint
npm run preview    # preview the production build

npx vitest run                          # run all tests once
npx vitest run src/path/to/file.test.ts # run a single test file
npx vitest                              # run tests in watch mode
```

## Architecture

This is a React 18 + TypeScript + Vite SPA — a self-study site with three learning tracks (DSA, Coding Principles, System Design). There are no API calls; all content is static TypeScript data.

### Data layer (`src/data/`)

Every lesson is a `Lesson` object defined in `src/data/types.ts`. The key fields:

- `slug` — URL segment used for routing
- `track` / `subTrack` — determines which data module and route it lives in
- `sections[]` — array of `{ heading, body (markdown), code?, visualizer? }` blocks; `body` is rendered via `react-markdown`
- `visualizer` — optional string key into `visualizerRegistry`

Lessons are co-located by topic (e.g. `src/data/dsa/slidingWindow.ts`), then assembled by the track index file (e.g. `src/data/dsa/index.ts`) into a `Track` object and a `lessonBySlug` lookup map. System Design is a nested structure: `src/data/systemDesign/{ddia,sdi,ddd}/`.

### Routing & lazy loading (`src/router.tsx`, `src/routeElements.tsx`)

Routes use React Router v6. Track data and lesson data are loaded lazily via dynamic `import()` inside `routeElements.tsx` — this is intentional to keep the initial bundle small. Each route renders either `TrackOverview` or `LessonPage` once the async load completes.

### Visualizers (`src/components/visualizers/`)

Every lesson section can embed an interactive visualizer by referencing its registry key. Visualizers are registered in `visualizerRegistry.ts` using `React.lazy()` so they are only loaded when the lesson that uses them is viewed.

Visualizers are grouped by track under `dsa/`, `principles/`, and `systemDesign/{ddia,sdi,ddd}/`. All visualizers receive `VisualizerProps` (`data?: unknown`) and are controlled by the shared `useAnimationLoop` hook (`src/components/visualizers/useAnimationLoop.ts`), which provides step/play/pause/speed state.

### Adding a new lesson

1. Create `src/data/<track>/<lessonSlug>.ts` exporting a `Lesson` object.
2. Import and add it to the track's `index.ts` (both the `lessons` array and any cluster).
3. If the lesson needs a visualizer, create the component under `src/components/visualizers/<track>/`, then register it in `visualizerRegistry.ts`.

### SEO (`src/components/seo/`)

`Seo.tsx` uses `document.head` manipulation (not Helmet) to set `<title>`, meta tags, and inject JSON-LD structured data. `seoUtils.ts` has factory functions for `CollectionPage` and `LearningResource` JSON-LD schemas.

### Styling

Tailwind CSS v3 with a custom design token set (colors like `text-muted`, `bg-bg-card`, `text-accent`, `border-border`). Custom colors are defined in `tailwind.config.ts`. The theme uses dark-mode-first styling.
