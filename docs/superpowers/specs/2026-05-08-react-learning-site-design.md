# React Learning Site — Design Spec

**Date:** 2026-05-08
**Status:** Approved

## Overview

Rebuild the existing HTML-based learning content into a unified React + Tailwind website. The site covers three learning tracks (DSA, Coding Principles, System Design) with ~50 lessons, interactive D3/anime.js visualizations, and a 3-level navigation hierarchy.

---

## Decisions

| Decision | Choice |
|---|---|
| Content approach | Rebuild in React (not iframed) |
| Interactivity | Recreate all D3/anime.js visualizations as React components |
| Navigation | Landing Hub → Track Overview → Lesson Page |
| Visual style | GitHub Dark (Inter font, blue accents, neutral grays) |
| Architecture | Vite SPA + TypeScript data files + component templates (Approach B) |

---

## Toolchain

- **Vite 5** — build tool
- **React 18** — UI framework
- **TypeScript** — strict mode
- **Tailwind CSS v3** — styling
- **React Router v6** — client-side routing
- **D3 v7** — data-driven visualizations
- **anime.js v3** — animation engine

---

## Project Structure

```
src/
├── data/
│   ├── types.ts                    ← shared Lesson + Track interfaces
│   ├── dsa/
│   │   ├── index.ts                ← track metadata + ordered lesson list
│   │   ├── slidingWindow.ts
│   │   ├── binarySearch.ts
│   │   └── ... (21 lesson files)
│   ├── principles/
│   │   ├── index.ts
│   │   └── ... (7 lesson files)
│   └── systemDesign/
│       ├── index.ts
│       ├── ddia/                   ← 8 lesson files
│       ├── sdi/                    ← 11 lesson files
│       └── ddd/                    ← 5 lesson files
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx
│   │   ├── PageShell.tsx
│   │   └── Breadcrumb.tsx
│   ├── lesson/
│   │   ├── LessonPage.tsx          ← orchestration template
│   │   ├── SectionBlock.tsx        ← renders one lesson section
│   │   ├── CodeBlock.tsx           ← syntax-highlighted code
│   │   └── KeyConceptCard.tsx      ← key concept chip/card
│   └── visualizers/
│       ├── VisualizerControls.tsx  ← shared prev/next/play/pause/reset
│       ├── visualizerRegistry.ts   ← slug → component map
│       ├── useAnimationLoop.ts     ← shared playback hook
│       └── [LessonName]Visualizer.tsx  ← one per lesson
├── pages/
│   ├── Home.tsx                    ← 3-track landing page
│   ├── TrackOverview.tsx           ← shared template for all track/sub-track overviews
│   └── LessonPage.tsx              ← shared lesson template
└── main.tsx
```

---

## Routing

```
/                                    → Home (3 track cards)
/dsa                                 → DSA overview (21 lessons in 4 clusters)
/dsa/:lessonSlug                     → DSA lesson
/principles                          → Principles overview (7 lessons)
/principles/:lessonSlug              → Principles lesson
/system-design                       → System Design hub (3 sub-track cards)
/system-design/ddia                  → DDIA overview (8 lessons)
/system-design/ddia/:lessonSlug      → DDIA lesson
/system-design/sdi                   → SDI overview (11 lessons)
/system-design/sdi/:lessonSlug       → SDI lesson
/system-design/ddd                   → DDD overview (5 lessons)
/system-design/ddd/:lessonSlug       → DDD lesson
```

---

## Data Shape

```ts
// src/data/types.ts

interface Lesson {
  slug: string
  title: string
  track: 'dsa' | 'principles' | 'system-design'
  subTrack?: 'ddia' | 'sdi' | 'ddd'
  cluster?: string               // e.g. "Foundation", "Graphs"
  lessonNumber?: number
  tagline: string
  keyConcepts: KeyConcept[]
  sections: Section[]
  nextLesson?: string
  prevLesson?: string
}

interface KeyConcept {
  label: string
  description: string
}

interface Section {
  heading: string
  body: string                   // markdown string, rendered via react-markdown
  code?: CodeSnippet
  visualizer?: string            // key into visualizerRegistry
}

interface CodeSnippet {
  language: string
  snippet: string
}

interface Track {
  slug: string
  title: string
  tagline: string
  lessons: Lesson[]
  clusters?: TrackCluster[]
}

interface TrackCluster {
  label: string
  description: string
  lessonSlugs: string[]
}
```

---

## SOLID + DRY Architecture

### Single Responsibility
- `data/` files: content only, no rendering logic
- `LessonPage.tsx`: layout orchestration only
- `SectionBlock`, `CodeBlock`, `KeyConceptCard`: each renders exactly one UI element
- Visualizer components: own only their D3/anime.js animation logic

### Open/Closed
- Adding a new lesson = new data file + optional new visualizer entry in registry
- `LessonPage.tsx` is never modified for new lessons

### Liskov / Interface Segregation
All visualizers implement one narrow interface:
```ts
interface VisualizerProps {
  step?: number
  data?: unknown    // each visualizer casts this to its own concrete type internally
}
```
`LessonPage` knows only this contract, never visualizer internals.

### Dependency Inversion
`LessonPage` depends on the `VisualizerRegistry` abstraction:
```ts
// visualizerRegistry.ts — the only file that imports concrete visualizer components
const registry: Record<string, React.ComponentType<VisualizerProps>> = {
  SlidingWindowVisualizer,
  BinarySearchVisualizer,
  // ...
}
export function getVisualizer(key: string) {
  return registry[key] ?? null
}
```

### DRY
- Lesson slug defined once in data, reused in routes, breadcrumbs, nav links, and cards
- `TrackOverview.tsx` is one shared template for all 5 track/sub-track overview pages
- `VisualizerControls` and `useAnimationLoop` are shared across all visualizers
- Where multiple lessons share the same animation type (e.g. graph traversal), a parameterized base component handles both

---

## Visualizer Pattern

Every visualizer follows this structure:

```tsx
function SlidingWindowVisualizer({ data }: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const { step, controls } = useAnimationLoop(maxSteps)

  useEffect(() => {
    renderFrame(svgRef.current, step, data)
  }, [step, data])

  return (
    <div className="visualizer-shell">
      <svg ref={svgRef} />
      <VisualizerControls {...controls} />
    </div>
  )
}
```

Visualizers are `React.lazy()` loaded so D3 is not bundled on the home page.

Where lessons share the same animation shape (e.g. BFS and DFS both use graph traversal), a single parameterized base component is used rather than duplicating logic.

---

## Visual Style

- **Background:** `#0d1117`
- **Card background:** `#161b22`
- **Border:** `#30363d`
- **Text:** `#e6edf3`
- **Muted text:** `#8b949e`
- **Accent (blue):** `#58a6ff`
- **Success (green):** `#3fb950`
- **Fonts:** Inter (UI), JetBrains Mono (code)

---

## Out of Scope

- Backend, CMS, or user accounts
- Progress tracking / persistence
- Search functionality
- Mobile-first (responsive is fine, but not the primary target)
