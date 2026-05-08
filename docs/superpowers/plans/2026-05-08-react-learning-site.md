# React Learning Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a unified React + Tailwind learning website that rebuilds all content from the existing HTML lesson files (~50 lessons across 3 tracks) with recreated D3/anime.js interactive visualizations.

**Architecture:** Vite SPA with TypeScript data files as the content layer, shared React component templates for rendering, and lazy-loaded per-lesson visualizer components using D3 v7. React Router v6 provides client-side routing with a 3-level hierarchy: Home → TrackOverview → LessonPage. SOLID + DRY enforced throughout: single-responsibility components, open/closed visualizer registry, shared visualizer infrastructure.

**Tech Stack:** Vite 5, React 18, TypeScript (strict), Tailwind CSS v3, React Router v6, D3 v7, anime.js v3, react-markdown, Vitest, React Testing Library

**Reference:** Design spec at `docs/superpowers/specs/2026-05-08-react-learning-site-design.md`

---

## File Map

```
src/
├── data/
│   ├── types.ts
│   ├── dsa/
│   │   ├── index.ts                         ← track metadata
│   │   ├── slidingWindow.ts                 ← lesson 01
│   │   ├── binarySearch.ts                  ← lesson 02
│   │   ├── recursion.ts                     ← lesson 03
│   │   ├── monotonicStack.ts                ← lesson 04
│   │   ├── dynamicProgramming.ts            ← lesson 05
│   │   ├── heap.ts                          ← lesson 06
│   │   ├── backtracking.ts                  ← lesson 07
│   │   ├── mixedMustDo.ts                   ← lesson 08
│   │   ├── arraysTwoPointersPrefix.ts       ← lesson 09
│   │   ├── hashingIntervalsSweep.ts         ← lesson 10
│   │   ├── linkedLists.ts                   ← lesson 11
│   │   ├── treesBst.ts                      ← lesson 12
│   │   ├── trie.ts                          ← lesson 13
│   │   ├── graphsBfsDfs.ts                  ← lesson 14
│   │   ├── graphsToposort.ts                ← lesson 15
│   │   ├── graphsShortestPath.ts            ← lesson 16
│   │   ├── graphsMst.ts                     ← lesson 17
│   │   ├── unionFind.ts                     ← lesson 18
│   │   ├── bitManipulation.ts               ← lesson 19
│   │   ├── stringAlgorithms.ts              ← lesson 20
│   │   └── designish.ts                     ← lesson 21
│   ├── principles/
│   │   ├── index.ts
│   │   ├── cleanCode.ts
│   │   ├── solidPrinciples.ts
│   │   ├── dryKissYagni.ts
│   │   ├── ooDesign.ts
│   │   ├── codeSmells.ts
│   │   ├── refactoringPatterns.ts
│   │   └── defensiveAdvanced.ts
│   └── systemDesign/
│       ├── index.ts
│       ├── ddia/
│       │   ├── index.ts
│       │   ├── reliabilityScalability.ts
│       │   ├── dataModels.ts
│       │   ├── storageRetrieval.ts
│       │   ├── replication.ts
│       │   ├── partitioning.ts
│       │   ├── transactions.ts
│       │   ├── distributedProblems.ts
│       │   └── batchStream.ts
│       ├── sdi/
│       │   ├── index.ts
│       │   ├── scalingFundamentals.ts
│       │   ├── coreDistributedSystems.ts
│       │   ├── rateLimiter.ts
│       │   ├── storageSearch.ts
│       │   ├── feedsMessaging.ts
│       │   ├── videoObjectStorage.ts
│       │   ├── geoRealtime.ts
│       │   ├── dataPipelines.ts
│       │   ├── financialSystems.ts
│       │   ├── interviewFoundations.ts
│       │   └── emailLeaderboard.ts
│       └── ddd/
│           ├── index.ts
│           ├── buildingBlocks.ts
│           ├── boundedContexts.ts
│           ├── domainEvents.ts
│           ├── architecturalPatterns.ts
│           └── dddInPractice.ts
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx
│   │   ├── PageShell.tsx
│   │   └── Breadcrumb.tsx
│   ├── lesson/
│   │   ├── LessonHero.tsx
│   │   ├── SectionBlock.tsx
│   │   ├── CodeBlock.tsx
│   │   └── KeyConceptCard.tsx
│   └── visualizers/
│       ├── VisualizerControls.tsx
│       ├── useAnimationLoop.ts
│       ├── visualizerRegistry.ts
│       ├── dsa/
│       │   ├── SlidingWindowVisualizer.tsx
│       │   ├── BinarySearchVisualizer.tsx
│       │   ├── RecursionVisualizer.tsx
│       │   ├── MonotonicStackVisualizer.tsx
│       │   ├── DynamicProgrammingVisualizer.tsx
│       │   ├── HeapVisualizer.tsx
│       │   ├── BacktrackingVisualizer.tsx
│       │   ├── MixedMustDoVisualizer.tsx
│       │   ├── ArraysTwoPointersPrefixVisualizer.tsx
│       │   ├── HashingIntervalsSweepVisualizer.tsx
│       │   ├── LinkedListsVisualizer.tsx
│       │   ├── TreesBstVisualizer.tsx
│       │   ├── TrieVisualizer.tsx
│       │   ├── GraphsBfsDfsVisualizer.tsx
│       │   ├── GraphsToposortVisualizer.tsx
│       │   ├── GraphsShortestPathVisualizer.tsx
│       │   ├── GraphsMstVisualizer.tsx
│       │   ├── UnionFindVisualizer.tsx
│       │   ├── BitManipulationVisualizer.tsx
│       │   ├── StringAlgorithmsVisualizer.tsx
│       │   └── DesignishVisualizer.tsx
│       ├── principles/
│       │   ├── CleanCodeVisualizer.tsx
│       │   ├── SolidPrinciplesVisualizer.tsx
│       │   ├── DryKissYagniVisualizer.tsx
│       │   ├── OoDesignVisualizer.tsx
│       │   ├── CodeSmellsVisualizer.tsx
│       │   ├── RefactoringPatternsVisualizer.tsx
│       │   └── DefensiveAdvancedVisualizer.tsx
│       └── systemDesign/
│           ├── ddia/ (8 visualizers — naming mirrors data files)
│           ├── sdi/  (11 visualizers)
│           └── ddd/  (5 visualizers)
├── pages/
│   ├── Home.tsx
│   ├── TrackOverview.tsx
│   └── LessonPage.tsx
├── router.tsx
├── main.tsx
└── index.css
```

---

## Task 1: Project Scaffold

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `tailwind.config.ts`, `postcss.config.js`, `index.html`, `src/main.tsx`, `src/index.css`

- [ ] **Step 1: Scaffold Vite + React + TypeScript project**

```bash
cd /Users/tapansabat/dev/interests/learn-tapansabat-io
npm create vite@latest . -- --template react-ts
```

When prompted about existing files, select "Ignore files and continue".

- [ ] **Step 2: Install dependencies**

```bash
npm install
npm install react-router-dom d3 animejs react-markdown
npm install -D @types/d3 tailwindcss postcss autoprefixer vitest @testing-library/react @testing-library/jest-dom @vitejs/plugin-react jsdom
npx tailwindcss init -p
```

- [ ] **Step 3: Configure Tailwind**

Replace `tailwind.config.ts` with:

```ts
import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0d1117',
        'bg-card': '#161b22',
        'bg-card-hover': '#1c2330',
        border: '#30363d',
        text: '#e6edf3',
        muted: '#8b949e',
        accent: '#58a6ff',
        green: '#3fb950',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
} satisfies Config
```

- [ ] **Step 4: Replace `src/index.css`**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700&family=JetBrains+Mono:wght@400;600&display=swap');

* { box-sizing: border-box; margin: 0; padding: 0; }
html { scroll-behavior: smooth; }
body { background: #0d1117; color: #e6edf3; font-family: 'Inter', sans-serif; }
```

- [ ] **Step 5: Configure Vitest in `vite.config.ts`**

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test-setup.ts',
  },
})
```

- [ ] **Step 6: Create `src/test-setup.ts`**

```ts
import '@testing-library/jest-dom'
```

- [ ] **Step 7: Replace `src/main.tsx`**

```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { RouterProvider } from 'react-router-dom'
import { router } from './router'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
)
```

- [ ] **Step 8: Create placeholder `src/router.tsx`**

```tsx
import { createBrowserRouter } from 'react-router-dom'

export const router = createBrowserRouter([
  { path: '/', element: <div>Home placeholder</div> },
])
```

- [ ] **Step 9: Verify the dev server starts**

```bash
npm run dev
```

Expected: Vite prints a local URL and the browser shows the placeholder.

- [ ] **Step 10: Commit**

```bash
git add -A
git commit -m "feat: scaffold Vite + React + Tailwind project"
```

---

## Task 2: Data Types

**Files:**
- Create: `src/data/types.ts`
- Test: `src/data/types.test.ts`

- [ ] **Step 1: Write the failing type-conformance test**

Create `src/data/types.test.ts`:

```ts
import { describe, it, expectTypeOf } from 'vitest'
import type { Lesson, Track, Section, KeyConcept, CodeSnippet } from './types'

describe('Lesson type', () => {
  it('accepts a valid lesson object', () => {
    const lesson: Lesson = {
      slug: 'sliding-window',
      title: 'Sliding Window',
      track: 'dsa',
      tagline: 'O(n) contiguous range scanning.',
      keyConcepts: [{ label: 'Window', description: 'A subarray bounded by two pointers.' }],
      sections: [
        {
          heading: 'Core Concept',
          body: '**Fixed window** advances left when right passes k.',
          code: { language: 'java', snippet: 'for (int r = k; r < n; r++) {}' },
          visualizer: 'SlidingWindowVisualizer',
        },
      ],
      nextLesson: 'binary-search',
    }
    expectTypeOf(lesson).toMatchTypeOf<Lesson>()
  })

  it('accepts a valid track object', () => {
    const track: Track = {
      slug: 'dsa',
      title: 'DSA',
      tagline: 'Pattern-first interview preparation.',
      lessons: [],
    }
    expectTypeOf(track).toMatchTypeOf<Track>()
  })
})
```

- [ ] **Step 2: Run to confirm it fails**

```bash
npx vitest run src/data/types.test.ts
```

Expected: FAIL — `Cannot find module './types'`

- [ ] **Step 3: Create `src/data/types.ts`**

```ts
export interface KeyConcept {
  label: string
  description: string
}

export interface CodeSnippet {
  language: string
  snippet: string
}

export interface Section {
  heading: string
  body: string                  // markdown string, rendered via react-markdown
  code?: CodeSnippet
  visualizer?: string           // key into visualizerRegistry
}

export interface Lesson {
  slug: string
  title: string
  track: 'dsa' | 'principles' | 'system-design'
  subTrack?: 'ddia' | 'sdi' | 'ddd'
  cluster?: string
  lessonNumber?: number
  tagline: string
  keyConcepts: KeyConcept[]
  sections: Section[]
  nextLesson?: string
  prevLesson?: string
}

export interface TrackCluster {
  label: string
  description: string
  lessonSlugs: string[]
}

export interface Track {
  slug: string
  title: string
  tagline: string
  lessons: Lesson[]
  clusters?: TrackCluster[]
}
```

- [ ] **Step 4: Run test to confirm it passes**

```bash
npx vitest run src/data/types.test.ts
```

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/data/types.ts src/data/types.test.ts
git commit -m "feat: add data type definitions"
```

---

## Task 3: DSA Data Files

**Files:**
- Create: `src/data/dsa/index.ts` and 21 lesson files

**Strategy:** Each lesson data file extracts content from its corresponding HTML source. Read the source HTML file, then author the TypeScript data file following the `Lesson` interface. The complete `slidingWindow.ts` example below establishes the pattern — apply it to all 21 lessons.

- [ ] **Step 1: Read source and create `src/data/dsa/slidingWindow.ts`**

Read source: `coding-concepts/dsa/01_sliding_window.html`

```ts
import type { Lesson } from '../types'

export const slidingWindow: Lesson = {
  slug: 'sliding-window',
  title: 'Sliding Window',
  track: 'dsa',
  cluster: 'Foundation',
  lessonNumber: 1,
  tagline: 'Contiguous subarray/substring satisfying a constraint — O(n) by maintaining a window that expands right and contracts left.',
  keyConcepts: [
    {
      label: 'Fixed Window',
      description: 'Window size stays constant at k. Advance left by 1 every time right passes k.',
    },
    {
      label: 'Variable Window',
      description: 'Window shrinks from the left whenever the constraint is violated. Right pointer never moves back.',
    },
    {
      label: 'Invariant',
      description: 'The window [left, right] always satisfies the problem constraint. Violations trigger left to advance.',
    },
  ],
  sections: [
    {
      heading: 'Core Concept',
      body: `Two variants share the same pointer-pair skeleton but differ in how the window contracts.

**Fixed Window (size k):** Advance left by 1 every time right advances past k.
\`\`\`
for i = k → n:
  add arr[i]
  remove arr[i-k]
  update answer
\`\`\`

**Variable Window:** Shrink from the left while the constraint is violated.
\`\`\`
while constraint_violated:
  remove arr[left]
  left++
\`\`\``,
    },
    {
      heading: 'Step-Through Visualizer',
      body: 'Observe how the left and right pointers move across the array as the window expands and contracts.',
      visualizer: 'SlidingWindowVisualizer',
    },
    {
      heading: 'Java Template',
      body: 'Fixed-window and variable-window templates ready to adapt.',
      code: {
        language: 'java',
        snippet: `// Fixed window (size k)
int sum = 0;
for (int i = 0; i < k; i++) sum += arr[i];
int max = sum;
for (int r = k; r < arr.length; r++) {
    sum += arr[r] - arr[r - k];
    max = Math.max(max, sum);
}

// Variable window
int left = 0;
Map<Character, Integer> freq = new HashMap<>();
int result = 0;
for (int right = 0; right < s.length(); right++) {
    freq.merge(s.charAt(right), 1, Integer::sum);
    while (freq.size() > k) {
        char c = s.charAt(left++);
        freq.merge(c, -1, Integer::sum);
        if (freq.get(c) == 0) freq.remove(c);
    }
    result = Math.max(result, right - left + 1);
}`,
      },
    },
  ],
  prevLesson: 'designish',
  nextLesson: 'binary-search',
}
```

- [ ] **Step 2: Create the remaining 20 DSA lesson files**

For each file below: read the source HTML at the listed path, extract the tagline, key concepts (the card/concept sections), section headings + prose + code snippets, then write the TypeScript data file following the exact same shape as `slidingWindow.ts` above.

| Output file | Source HTML | `slug` | `cluster` | `lessonNumber` | `prevLesson` | `nextLesson` |
|---|---|---|---|---|---|---|
| `src/data/dsa/binarySearch.ts` | `coding-concepts/dsa/02_binary_search.html` | `binary-search` | Foundation | 2 | `sliding-window` | `recursion` |
| `src/data/dsa/recursion.ts` | `coding-concepts/dsa/03_recursion.html` | `recursion` | Foundation | 3 | `binary-search` | `monotonic-stack` |
| `src/data/dsa/monotonicStack.ts` | `coding-concepts/dsa/04_monotonic_stack.html` | `monotonic-stack` | Foundation | 4 | `recursion` | `dynamic-programming` |
| `src/data/dsa/dynamicProgramming.ts` | `coding-concepts/dsa/05_dynamic_programming.html` | `dynamic-programming` | Foundation | 5 | `monotonic-stack` | `heap` |
| `src/data/dsa/heap.ts` | `coding-concepts/dsa/06_heap_priority_queue.html` | `heap` | Core Toolkit | 6 | `dynamic-programming` | `backtracking` |
| `src/data/dsa/backtracking.ts` | `coding-concepts/dsa/07_backtracking.html` | `backtracking` | Core Toolkit | 7 | `heap` | `mixed-must-do` |
| `src/data/dsa/mixedMustDo.ts` | `coding-concepts/dsa/08_mixed_must_do.html` | `mixed-must-do` | Core Toolkit | 8 | `backtracking` | `arrays-two-pointers-prefix` |
| `src/data/dsa/arraysTwoPointersPrefix.ts` | `coding-concepts/dsa/09_arrays_two_pointers_prefix_sums.html` | `arrays-two-pointers-prefix` | Core Toolkit | 9 | `mixed-must-do` | `hashing-intervals-sweep` |
| `src/data/dsa/hashingIntervalsSweep.ts` | `coding-concepts/dsa/10_hashing_intervals_sweep_line.html` | `hashing-intervals-sweep` | Core Toolkit | 10 | `arrays-two-pointers-prefix` | `linked-lists` |
| `src/data/dsa/linkedLists.ts` | `coding-concepts/dsa/11_linked_lists.html` | `linked-lists` | Core Toolkit | 11 | `hashing-intervals-sweep` | `trees-bst` |
| `src/data/dsa/treesBst.ts` | `coding-concepts/dsa/12_trees_bst.html` | `trees-bst` | Core Toolkit | 12 | `linked-lists` | `trie` |
| `src/data/dsa/trie.ts` | `coding-concepts/dsa/13_trie.html` | `trie` | Core Toolkit | 13 | `trees-bst` | `graphs-bfs-dfs` |
| `src/data/dsa/graphsBfsDfs.ts` | `coding-concepts/dsa/14_graphs_bfs_dfs.html` | `graphs-bfs-dfs` | Graphs | 14 | `trie` | `graphs-toposort` |
| `src/data/dsa/graphsToposort.ts` | `coding-concepts/dsa/15_graphs_toposort.html` | `graphs-toposort` | Graphs | 15 | `graphs-bfs-dfs` | `graphs-shortest-path` |
| `src/data/dsa/graphsShortestPath.ts` | `coding-concepts/dsa/16_graphs_shortest_path.html` | `graphs-shortest-path` | Graphs | 16 | `graphs-toposort` | `graphs-mst` |
| `src/data/dsa/graphsMst.ts` | `coding-concepts/dsa/17_graphs_mst.html` | `graphs-mst` | Graphs | 17 | `graphs-shortest-path` | `union-find` |
| `src/data/dsa/unionFind.ts` | `coding-concepts/dsa/18_union_find_dsu.html` | `union-find` | Graphs | 18 | `graphs-mst` | `bit-manipulation` |
| `src/data/dsa/bitManipulation.ts` | `coding-concepts/dsa/19_bit_manipulation.html` | `bit-manipulation` | Edge Cases | 19 | `union-find` | `string-algorithms` |
| `src/data/dsa/stringAlgorithms.ts` | `coding-concepts/dsa/20_string_algorithms_parsing.html` | `string-algorithms` | Edge Cases | 20 | `bit-manipulation` | `designish` |
| `src/data/dsa/designish.ts` | `coding-concepts/dsa/21_designish_lru_lfu_stream.html` | `designish` | Edge Cases | 21 | `string-algorithms` | `sliding-window` |

- [ ] **Step 3: Create `src/data/dsa/index.ts`**

```ts
import type { Track } from '../types'
import { slidingWindow } from './slidingWindow'
import { binarySearch } from './binarySearch'
import { recursion } from './recursion'
import { monotonicStack } from './monotonicStack'
import { dynamicProgramming } from './dynamicProgramming'
import { heap } from './heap'
import { backtracking } from './backtracking'
import { mixedMustDo } from './mixedMustDo'
import { arraysTwoPointersPrefix } from './arraysTwoPointersPrefix'
import { hashingIntervalsSweep } from './hashingIntervalsSweep'
import { linkedLists } from './linkedLists'
import { treesBst } from './treesBst'
import { trie } from './trie'
import { graphsBfsDfs } from './graphsBfsDfs'
import { graphsToposort } from './graphsToposort'
import { graphsShortestPath } from './graphsShortestPath'
import { graphsMst } from './graphsMst'
import { unionFind } from './unionFind'
import { bitManipulation } from './bitManipulation'
import { stringAlgorithms } from './stringAlgorithms'
import { designish } from './designish'

export const dsaTrack: Track = {
  slug: 'dsa',
  title: 'Problem Solving',
  tagline: 'Pattern-first DSA preparation for coding interviews. 21 interactive lessons in Java.',
  lessons: [
    slidingWindow, binarySearch, recursion, monotonicStack, dynamicProgramming,
    heap, backtracking, mixedMustDo, arraysTwoPointersPrefix, hashingIntervalsSweep,
    linkedLists, treesBst, trie,
    graphsBfsDfs, graphsToposort, graphsShortestPath, graphsMst, unionFind,
    bitManipulation, stringAlgorithms, designish,
  ],
  clusters: [
    {
      label: 'Foundation',
      description: 'Core templates for windowing, search, recursion, stack thinking, and DP state design.',
      lessonSlugs: ['sliding-window', 'binary-search', 'recursion', 'monotonic-stack', 'dynamic-programming'],
    },
    {
      label: 'Core Toolkit',
      description: 'High-frequency interview building blocks.',
      lessonSlugs: ['heap', 'backtracking', 'mixed-must-do', 'arrays-two-pointers-prefix', 'hashing-intervals-sweep', 'linked-lists', 'trees-bst', 'trie'],
    },
    {
      label: 'Graphs',
      description: 'Traversal, DAG ordering, shortest paths, spanning trees, and connectivity.',
      lessonSlugs: ['graphs-bfs-dfs', 'graphs-toposort', 'graphs-shortest-path', 'graphs-mst', 'union-find'],
    },
    {
      label: 'Edge Cases',
      description: 'Bit tricks, string parsing, and interview-style data-structure design.',
      lessonSlugs: ['bit-manipulation', 'string-algorithms', 'designish'],
    },
  ],
}

export const dsaLessonBySlug = Object.fromEntries(
  dsaTrack.lessons.map((l) => [l.slug, l])
)
```

- [ ] **Step 4: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: No errors.

- [ ] **Step 5: Commit**

```bash
git add src/data/dsa/
git commit -m "feat: add DSA track data files (21 lessons)"
```

---

## Task 4: Principles Data Files

**Files:**
- Create: `src/data/principles/index.ts` and 7 lesson files

- [ ] **Step 1: Create 7 principles lesson files**

For each file: read the source HTML, extract content, write the TypeScript data file following the `Lesson` interface. `track` is `'principles'`, no `subTrack`, no `cluster`.

| Output file | Source HTML | `slug` | `lessonNumber` | `prevLesson` | `nextLesson` |
|---|---|---|---|---|---|
| `src/data/principles/cleanCode.ts` | `coding-concepts/principles/01_clean_code_fundamentals.html` | `clean-code` | 1 | `defensive-advanced` | `solid-principles` |
| `src/data/principles/solidPrinciples.ts` | `coding-concepts/principles/02_solid_principles.html` | `solid-principles` | 2 | `clean-code` | `dry-kiss-yagni` |
| `src/data/principles/dryKissYagni.ts` | `coding-concepts/principles/03_dry_kiss_yagni.html` | `dry-kiss-yagni` | 3 | `solid-principles` | `oo-design` |
| `src/data/principles/ooDesign.ts` | `coding-concepts/principles/04_oo_design_principles.html` | `oo-design` | 4 | `dry-kiss-yagni` | `code-smells` |
| `src/data/principles/codeSmells.ts` | `coding-concepts/principles/05_code_smells.html` | `code-smells` | 5 | `oo-design` | `refactoring-patterns` |
| `src/data/principles/refactoringPatterns.ts` | `coding-concepts/principles/06_refactoring_patterns.html` | `refactoring-patterns` | 6 | `code-smells` | `defensive-advanced` |
| `src/data/principles/defensiveAdvanced.ts` | `coding-concepts/principles/07_defensive_and_advanced.html` | `defensive-advanced` | 7 | `refactoring-patterns` | `clean-code` |

- [ ] **Step 2: Create `src/data/principles/index.ts`**

```ts
import type { Track } from '../types'
import { cleanCode } from './cleanCode'
import { solidPrinciples } from './solidPrinciples'
import { dryKissYagni } from './dryKissYagni'
import { ooDesign } from './ooDesign'
import { codeSmells } from './codeSmells'
import { refactoringPatterns } from './refactoringPatterns'
import { defensiveAdvanced } from './defensiveAdvanced'

export const principlesTrack: Track = {
  slug: 'principles',
  title: 'Coding Principles',
  tagline: 'Clean code, SOLID, DRY/KISS/YAGNI, OO design, code smells, and refactoring — the craft behind maintainable software.',
  lessons: [cleanCode, solidPrinciples, dryKissYagni, ooDesign, codeSmells, refactoringPatterns, defensiveAdvanced],
}

export const principlesLessonBySlug = Object.fromEntries(
  principlesTrack.lessons.map((l) => [l.slug, l])
)
```

- [ ] **Step 3: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: No errors.

- [ ] **Step 4: Commit**

```bash
git add src/data/principles/
git commit -m "feat: add Coding Principles track data files (7 lessons)"
```

---

## Task 5: System Design Data Files

**Files:**
- Create: `src/data/systemDesign/ddia/`, `src/data/systemDesign/sdi/`, `src/data/systemDesign/ddd/`, `src/data/systemDesign/index.ts`

- [ ] **Step 1: Create 8 DDIA lesson files**

`track: 'system-design'`, `subTrack: 'ddia'`

| Output file | Source HTML | `slug` | `lessonNumber` | `prevLesson` | `nextLesson` |
|---|---|---|---|---|---|
| `reliabilityScalability.ts` | `system-design-concepts/data-intensive-application/01_reliability_scalability.html` | `ddia-reliability-scalability` | 1 | `ddia-batch-stream` | `ddia-data-models` |
| `dataModels.ts` | `…/02_data_models.html` | `ddia-data-models` | 2 | `ddia-reliability-scalability` | `ddia-storage-retrieval` |
| `storageRetrieval.ts` | `…/03_storage_retrieval_encoding.html` | `ddia-storage-retrieval` | 3 | `ddia-data-models` | `ddia-replication` |
| `replication.ts` | `…/04_replication.html` | `ddia-replication` | 4 | `ddia-storage-retrieval` | `ddia-partitioning` |
| `partitioning.ts` | `…/05_partitioning.html` | `ddia-partitioning` | 5 | `ddia-replication` | `ddia-transactions` |
| `transactions.ts` | `…/06_transactions.html` | `ddia-transactions` | 6 | `ddia-partitioning` | `ddia-distributed-problems` |
| `distributedProblems.ts` | `…/07_distributed_problems_consensus.html` | `ddia-distributed-problems` | 7 | `ddia-transactions` | `ddia-batch-stream` |
| `batchStream.ts` | `…/08_batch_stream_future.html` | `ddia-batch-stream` | 8 | `ddia-distributed-problems` | `ddia-reliability-scalability` |

- [ ] **Step 2: Create `src/data/systemDesign/ddia/index.ts`**

```ts
import type { Track } from '../../types'
import { reliabilityScalability } from './reliabilityScalability'
import { dataModels } from './dataModels'
import { storageRetrieval } from './storageRetrieval'
import { replication } from './replication'
import { partitioning } from './partitioning'
import { transactions } from './transactions'
import { distributedProblems } from './distributedProblems'
import { batchStream } from './batchStream'

export const ddiaTrack: Track = {
  slug: 'ddia',
  title: 'Designing Data-Intensive Applications',
  tagline: 'Core concepts from the Kleppmann book: reliability, replication, consensus, and stream processing.',
  lessons: [reliabilityScalability, dataModels, storageRetrieval, replication, partitioning, transactions, distributedProblems, batchStream],
}

export const ddiaLessonBySlug = Object.fromEntries(ddiaTrack.lessons.map((l) => [l.slug, l]))
```

- [ ] **Step 3: Create 11 SDI lesson files**

`track: 'system-design'`, `subTrack: 'sdi'`

| Output file | Source HTML | `slug` | `lessonNumber` | `prevLesson` | `nextLesson` |
|---|---|---|---|---|---|
| `scalingFundamentals.ts` | `system-design-concepts/system-design-interview/01_scaling_fundamentals.html` | `sdi-scaling-fundamentals` | 1 | `sdi-email-leaderboard` | `sdi-core-distributed` |
| `coreDistributedSystems.ts` | `…/02_core_distributed_systems.html` | `sdi-core-distributed` | 2 | `sdi-scaling-fundamentals` | `sdi-rate-limiter` |
| `rateLimiter.ts` | `…/03_rate_limiter_and_id_gen.html` | `sdi-rate-limiter` | 3 | `sdi-core-distributed` | `sdi-storage-search` |
| `storageSearch.ts` | `…/04_storage_and_search.html` | `sdi-storage-search` | 4 | `sdi-rate-limiter` | `sdi-feeds-messaging` |
| `feedsMessaging.ts` | `…/05_feeds_and_messaging.html` | `sdi-feeds-messaging` | 5 | `sdi-storage-search` | `sdi-video-object-storage` |
| `videoObjectStorage.ts` | `…/06_video_and_object_storage.html` | `sdi-video-object-storage` | 6 | `sdi-feeds-messaging` | `sdi-geo-realtime` |
| `geoRealtime.ts` | `…/07_geo_and_realtime.html` | `sdi-geo-realtime` | 7 | `sdi-video-object-storage` | `sdi-data-pipelines` |
| `dataPipelines.ts` | `…/08_data_pipelines.html` | `sdi-data-pipelines` | 8 | `sdi-geo-realtime` | `sdi-financial-systems` |
| `financialSystems.ts` | `…/09_financial_systems.html` | `sdi-financial-systems` | 9 | `sdi-data-pipelines` | `sdi-interview-foundations` |
| `interviewFoundations.ts` | `…/10_interview_foundations.html` | `sdi-interview-foundations` | 10 | `sdi-financial-systems` | `sdi-email-leaderboard` |
| `emailLeaderboard.ts` | `…/11_email_and_leaderboard.html` | `sdi-email-leaderboard` | 11 | `sdi-interview-foundations` | `sdi-scaling-fundamentals` |

- [ ] **Step 4: Create `src/data/systemDesign/sdi/index.ts`** (same structure as DDIA index, importing all 11 files)

- [ ] **Step 5: Create 5 DDD lesson files**

`track: 'system-design'`, `subTrack: 'ddd'`

| Output file | Source HTML | `slug` | `lessonNumber` | `prevLesson` | `nextLesson` |
|---|---|---|---|---|---|
| `buildingBlocks.ts` | `system-design-concepts/domain-driven-design/01_building_blocks.html` | `ddd-building-blocks` | 1 | `ddd-in-practice` | `ddd-bounded-contexts` |
| `boundedContexts.ts` | `…/02_bounded_contexts.html` | `ddd-bounded-contexts` | 2 | `ddd-building-blocks` | `ddd-domain-events` |
| `domainEvents.ts` | `…/03_domain_events.html` | `ddd-domain-events` | 3 | `ddd-bounded-contexts` | `ddd-architectural-patterns` |
| `architecturalPatterns.ts` | `…/04_architectural_patterns.html` | `ddd-architectural-patterns` | 4 | `ddd-domain-events` | `ddd-in-practice` |
| `dddInPractice.ts` | `…/05_ddd_in_practice.html` | `ddd-in-practice` | 5 | `ddd-architectural-patterns` | `ddd-building-blocks` |

- [ ] **Step 6: Create `src/data/systemDesign/ddd/index.ts`** (same structure, importing all 5 files)

- [ ] **Step 7: Create `src/data/systemDesign/index.ts`**

```ts
import type { Track } from '../types'
import { ddiaTrack, ddiaLessonBySlug } from './ddia'
import { sdiTrack, sdiLessonBySlug } from './sdi'
import { dddTrack, dddLessonBySlug } from './ddd'

export { ddiaTrack, sdiTrack, dddTrack }

export const systemDesignSubTracks: Track[] = [ddiaTrack, sdiTrack, dddTrack]

export const systemDesignLessonBySlug = {
  ...ddiaLessonBySlug,
  ...sdiLessonBySlug,
  ...dddLessonBySlug,
}
```

- [ ] **Step 8: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: No errors.

- [ ] **Step 9: Commit**

```bash
git add src/data/systemDesign/
git commit -m "feat: add System Design track data files (24 lessons)"
```

---

## Task 6: Layout Components

**Files:**
- Create: `src/components/layout/Navbar.tsx`, `src/components/layout/PageShell.tsx`, `src/components/layout/Breadcrumb.tsx`
- Test: `src/components/layout/Navbar.test.tsx`

- [ ] **Step 1: Write the failing Navbar test**

```tsx
// src/components/layout/Navbar.test.tsx
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Navbar } from './Navbar'

describe('Navbar', () => {
  it('renders track links', () => {
    render(<MemoryRouter><Navbar /></MemoryRouter>)
    expect(screen.getByText('DSA')).toBeInTheDocument()
    expect(screen.getByText('Principles')).toBeInTheDocument()
    expect(screen.getByText('System Design')).toBeInTheDocument()
  })

  it('renders the site logo', () => {
    render(<MemoryRouter><Navbar /></MemoryRouter>)
    expect(screen.getByText('Learn')).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run to confirm it fails**

```bash
npx vitest run src/components/layout/Navbar.test.tsx
```

Expected: FAIL — `Cannot find module './Navbar'`

- [ ] **Step 3: Create `src/components/layout/Navbar.tsx`**

```tsx
import { Link, NavLink } from 'react-router-dom'

const navLinks = [
  { to: '/dsa', label: 'DSA' },
  { to: '/principles', label: 'Principles' },
  { to: '/system-design', label: 'System Design' },
]

export function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 h-12 flex items-center gap-6 px-6 bg-bg/90 backdrop-blur border-b border-border">
      <Link to="/" className="font-bold text-accent text-sm">Learn</Link>
      <div className="flex gap-4 ml-4">
        {navLinks.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `text-xs transition-colors ${isActive ? 'text-text' : 'text-muted hover:text-text'}`
            }
          >
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
```

- [ ] **Step 4: Run test to confirm it passes**

```bash
npx vitest run src/components/layout/Navbar.test.tsx
```

Expected: PASS

- [ ] **Step 5: Create `src/components/layout/Breadcrumb.tsx`**

```tsx
import { Link } from 'react-router-dom'

interface BreadcrumbItem {
  label: string
  to?: string
}

interface BreadcrumbProps {
  items: BreadcrumbItem[]
}

export function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-muted mb-6">
      {items.map((item, i) => (
        <span key={i} className="flex items-center gap-2">
          {i > 0 && <span>/</span>}
          {item.to ? (
            <Link to={item.to} className="hover:text-text transition-colors">{item.label}</Link>
          ) : (
            <span className="text-text">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  )
}
```

- [ ] **Step 6: Create `src/components/layout/PageShell.tsx`**

```tsx
import type { ReactNode } from 'react'
import { Navbar } from './Navbar'

interface PageShellProps {
  children: ReactNode
}

export function PageShell({ children }: PageShellProps) {
  return (
    <div className="min-h-screen bg-bg text-text">
      <Navbar />
      <main className="max-w-5xl mx-auto px-6 pt-20 pb-16">{children}</main>
    </div>
  )
}
```

- [ ] **Step 7: Commit**

```bash
git add src/components/layout/
git commit -m "feat: add layout components (Navbar, PageShell, Breadcrumb)"
```

---

## Task 7: Lesson Components

**Files:**
- Create: `src/components/lesson/LessonHero.tsx`, `src/components/lesson/KeyConceptCard.tsx`, `src/components/lesson/CodeBlock.tsx`, `src/components/lesson/SectionBlock.tsx`
- Test: `src/components/lesson/SectionBlock.test.tsx`

- [ ] **Step 1: Install react-markdown**

```bash
npm install react-markdown
```

- [ ] **Step 2: Write failing SectionBlock test**

```tsx
// src/components/lesson/SectionBlock.test.tsx
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { SectionBlock } from './SectionBlock'
import type { Section } from '../../data/types'

describe('SectionBlock', () => {
  it('renders section heading', () => {
    const section: Section = { heading: 'Core Concept', body: 'Some explanation.' }
    render(<MemoryRouter><SectionBlock section={section} /></MemoryRouter>)
    expect(screen.getByText('Core Concept')).toBeInTheDocument()
  })

  it('renders code snippet when present', () => {
    const section: Section = {
      heading: 'Template',
      body: 'Use this template.',
      code: { language: 'java', snippet: 'int x = 0;' },
    }
    render(<MemoryRouter><SectionBlock section={section} /></MemoryRouter>)
    expect(screen.getByText(/int x = 0/)).toBeInTheDocument()
  })
})
```

- [ ] **Step 3: Run to confirm it fails**

```bash
npx vitest run src/components/lesson/SectionBlock.test.tsx
```

- [ ] **Step 4: Create `src/components/lesson/LessonHero.tsx`**

```tsx
import type { Lesson } from '../../data/types'

interface LessonHeroProps {
  lesson: Lesson
}

export function LessonHero({ lesson }: LessonHeroProps) {
  return (
    <div className="text-center py-12 mb-10">
      {lesson.lessonNumber !== undefined && (
        <div className="font-mono text-accent text-sm tracking-widest mb-2">
          LESSON {String(lesson.lessonNumber).padStart(2, '0')}
        </div>
      )}
      <h1 className="text-4xl font-bold text-text mb-3">{lesson.title}</h1>
      <p className="text-muted text-base max-w-xl mx-auto">{lesson.tagline}</p>
    </div>
  )
}
```

- [ ] **Step 5: Create `src/components/lesson/KeyConceptCard.tsx`**

```tsx
import type { KeyConcept } from '../../data/types'

interface KeyConceptCardProps {
  concept: KeyConcept
}

export function KeyConceptCard({ concept }: KeyConceptCardProps) {
  return (
    <div className="bg-bg-card border border-border rounded-lg p-4">
      <h3 className="font-semibold text-accent text-sm mb-1">{concept.label}</h3>
      <p className="text-muted text-sm leading-relaxed">{concept.description}</p>
    </div>
  )
}
```

- [ ] **Step 6: Create `src/components/lesson/CodeBlock.tsx`**

```tsx
import type { CodeSnippet } from '../../data/types'
import { useState } from 'react'

interface CodeBlockProps {
  code: CodeSnippet
}

export function CodeBlock({ code }: CodeBlockProps) {
  const [copied, setCopied] = useState(false)

  function handleCopy() {
    navigator.clipboard.writeText(code.snippet)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="relative mt-4">
      <div className="flex items-center justify-between px-4 py-2 bg-bg border border-border rounded-t-lg">
        <span className="font-mono text-xs text-muted">{code.language}</span>
        <button
          onClick={handleCopy}
          className="text-xs text-muted hover:text-text transition-colors"
        >
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <pre className="bg-bg border border-t-0 border-border rounded-b-lg p-4 overflow-x-auto font-mono text-xs leading-relaxed text-text">
        <code>{code.snippet}</code>
      </pre>
    </div>
  )
}
```

- [ ] **Step 7: Create `src/components/lesson/SectionBlock.tsx`**

```tsx
import ReactMarkdown from 'react-markdown'
import type { Section } from '../../data/types'
import { CodeBlock } from './CodeBlock'
import { Suspense } from 'react'
import { getVisualizer } from '../visualizers/visualizerRegistry'

interface SectionBlockProps {
  section: Section
}

export function SectionBlock({ section }: SectionBlockProps) {
  // getVisualizer already returns a React.lazy() component — do NOT wrap in lazy() again
  const VisualizerComponent = section.visualizer ? getVisualizer(section.visualizer) : null

  return (
    <div className="mb-10">
      <h2 className="text-lg font-semibold text-accent mb-3">{section.heading}</h2>
      <div className="prose prose-invert prose-sm max-w-none text-muted leading-relaxed">
        <ReactMarkdown>{section.body}</ReactMarkdown>
      </div>
      {section.code && <CodeBlock code={section.code} />}
      {VisualizerComponent && (
        <Suspense fallback={<div className="h-40 bg-bg-card border border-border rounded-lg animate-pulse mt-4" />}>
          <VisualizerComponent />
        </Suspense>
      )}
    </div>
  )
}
```

- [ ] **Step 8: Run test to confirm it passes**

```bash
npx vitest run src/components/lesson/SectionBlock.test.tsx
```

Expected: PASS

- [ ] **Step 9: Commit**

```bash
git add src/components/lesson/
git commit -m "feat: add lesson components (LessonHero, KeyConceptCard, CodeBlock, SectionBlock)"
```

---

## Task 8: Visualizer Infrastructure

**Files:**
- Create: `src/components/visualizers/useAnimationLoop.ts`, `src/components/visualizers/VisualizerControls.tsx`, `src/components/visualizers/visualizerRegistry.ts`
- Test: `src/components/visualizers/useAnimationLoop.test.ts`

- [ ] **Step 1: Write failing useAnimationLoop test**

```ts
// src/components/visualizers/useAnimationLoop.test.ts
import { renderHook, act } from '@testing-library/react'
import { useAnimationLoop } from './useAnimationLoop'

describe('useAnimationLoop', () => {
  it('initializes at step 0', () => {
    const { result } = renderHook(() => useAnimationLoop(5))
    expect(result.current.step).toBe(0)
    expect(result.current.isPlaying).toBe(false)
  })

  it('stepForward increments step', () => {
    const { result } = renderHook(() => useAnimationLoop(5))
    act(() => result.current.stepForward())
    expect(result.current.step).toBe(1)
  })

  it('stepBack decrements step', () => {
    const { result } = renderHook(() => useAnimationLoop(5))
    act(() => { result.current.stepForward(); result.current.stepBack() })
    expect(result.current.step).toBe(0)
  })

  it('does not go below step 0', () => {
    const { result } = renderHook(() => useAnimationLoop(5))
    act(() => result.current.stepBack())
    expect(result.current.step).toBe(0)
  })

  it('does not exceed maxSteps', () => {
    const { result } = renderHook(() => useAnimationLoop(2))
    act(() => { result.current.stepForward(); result.current.stepForward(); result.current.stepForward() })
    expect(result.current.step).toBe(2)
  })

  it('reset returns to step 0', () => {
    const { result } = renderHook(() => useAnimationLoop(5))
    act(() => { result.current.stepForward(); result.current.reset() })
    expect(result.current.step).toBe(0)
  })
})
```

- [ ] **Step 2: Run to confirm it fails**

```bash
npx vitest run src/components/visualizers/useAnimationLoop.test.ts
```

- [ ] **Step 3: Create `src/components/visualizers/useAnimationLoop.ts`**

```ts
import { useState, useEffect, useCallback, useRef } from 'react'

interface AnimationLoop {
  step: number
  isPlaying: boolean
  maxSteps: number
  stepForward: () => void
  stepBack: () => void
  reset: () => void
  togglePlay: () => void
  setSpeed: (ms: number) => void
}

export function useAnimationLoop(maxSteps: number, initialSpeed = 700): AnimationLoop {
  const [step, setStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeedState] = useState(initialSpeed)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const stepForward = useCallback(() => {
    setStep((s) => Math.min(s + 1, maxSteps))
  }, [maxSteps])

  const stepBack = useCallback(() => {
    setStep((s) => Math.max(s - 1, 0))
  }, [])

  const reset = useCallback(() => {
    setStep(0)
    setIsPlaying(false)
  }, [])

  const togglePlay = useCallback(() => {
    setIsPlaying((p) => !p)
  }, [])

  const setSpeed = useCallback((ms: number) => {
    setSpeedState(ms)
  }, [])

  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        setStep((s) => {
          if (s >= maxSteps) { setIsPlaying(false); return s }
          return s + 1
        })
      }, speed)
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [isPlaying, speed, maxSteps])

  return { step, isPlaying, maxSteps, stepForward, stepBack, reset, togglePlay, setSpeed }
}
```

- [ ] **Step 4: Run test to confirm it passes**

```bash
npx vitest run src/components/visualizers/useAnimationLoop.test.ts
```

Expected: PASS

- [ ] **Step 5: Create `src/components/visualizers/VisualizerControls.tsx`**

```tsx
interface VisualizerControlsProps {
  step: number
  maxSteps: number
  isPlaying: boolean
  onStepForward: () => void
  onStepBack: () => void
  onReset: () => void
  onTogglePlay: () => void
  onSpeedChange: (ms: number) => void
}

export function VisualizerControls({
  step, maxSteps, isPlaying,
  onStepForward, onStepBack, onReset, onTogglePlay, onSpeedChange,
}: VisualizerControlsProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 mt-3">
      <button onClick={onReset} className="px-3 py-1.5 text-xs bg-bg-card border border-border rounded hover:border-accent hover:text-accent transition-colors text-muted">Reset</button>
      <button onClick={onStepBack} className="px-3 py-1.5 text-xs bg-bg-card border border-border rounded hover:border-accent hover:text-accent transition-colors text-muted">← Back</button>
      <button
        onClick={onTogglePlay}
        className="px-3 py-1.5 text-xs bg-accent text-bg font-semibold rounded hover:opacity-90 transition-opacity"
      >
        {isPlaying ? 'Pause' : 'Play'}
      </button>
      <button onClick={onStepForward} className="px-3 py-1.5 text-xs bg-bg-card border border-border rounded hover:border-accent hover:text-accent transition-colors text-muted">Step →</button>
      <div className="flex items-center gap-2 text-xs text-muted ml-auto">
        <span>Speed</span>
        <input
          type="range" min={200} max={1500} step={100} defaultValue={700}
          onChange={(e) => onSpeedChange(Number(e.target.value))}
          className="w-24 accent-accent"
        />
        <span className="font-mono text-text">{step} / {maxSteps}</span>
      </div>
    </div>
  )
}
```

- [ ] **Step 6: Create placeholder `src/components/visualizers/visualizerRegistry.ts`**

This registry will be populated in Task 15 once all visualizer components are built. For now it exports an empty map so the app compiles.

```ts
import type { ComponentType } from 'react'

export interface VisualizerProps {
  data?: unknown    // each visualizer casts this to its own concrete type internally
}

const registry = new Map<string, ComponentType<VisualizerProps>>()

export function registerVisualizer(key: string, component: ComponentType<VisualizerProps>) {
  registry.set(key, component)
}

export function getVisualizer(key: string): ComponentType<VisualizerProps> | null {
  return registry.get(key) ?? null
}
```

- [ ] **Step 7: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

- [ ] **Step 8: Commit**

```bash
git add src/components/visualizers/useAnimationLoop.ts src/components/visualizers/VisualizerControls.tsx src/components/visualizers/visualizerRegistry.ts src/components/visualizers/useAnimationLoop.test.ts
git commit -m "feat: add visualizer infrastructure (hook, controls, registry)"
```

---

## Task 9: Pages — Home, TrackOverview, LessonPage

**Files:**
- Create: `src/pages/Home.tsx`, `src/pages/TrackOverview.tsx`, `src/pages/LessonPage.tsx`
- Test: `src/pages/Home.test.tsx`

- [ ] **Step 1: Write failing Home test**

```tsx
// src/pages/Home.test.tsx
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Home } from './Home'

describe('Home', () => {
  it('renders all three track cards', () => {
    render(<MemoryRouter><Home /></MemoryRouter>)
    expect(screen.getByText('Problem Solving')).toBeInTheDocument()
    expect(screen.getByText('Coding Principles')).toBeInTheDocument()
    expect(screen.getByText('System Design')).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run to confirm it fails**

```bash
npx vitest run src/pages/Home.test.tsx
```

- [ ] **Step 3: Create `src/pages/Home.tsx`**

```tsx
import { Link } from 'react-router-dom'
import { PageShell } from '../components/layout/PageShell'
import { dsaTrack } from '../data/dsa'
import { principlesTrack } from '../data/principles'
import { systemDesignSubTracks } from '../data/systemDesign'

const tracks = [
  {
    track: dsaTrack,
    to: '/dsa',
    accentColor: 'text-green-400',
    label: '21 lessons · Java',
  },
  {
    track: principlesTrack,
    to: '/principles',
    accentColor: 'text-accent',
    label: '7 lessons',
  },
  {
    track: { slug: 'system-design', title: 'System Design', tagline: 'DDIA, System Design Interview, and Domain-Driven Design.' },
    to: '/system-design',
    accentColor: 'text-purple-400',
    label: `${systemDesignSubTracks.reduce((n, t) => n + t.lessons.length, 0)} lessons across 3 sub-tracks`,
  },
]

export function Home() {
  return (
    <PageShell>
      <div className="text-center py-16 mb-12">
        <h1 className="text-5xl font-bold text-text mb-4">Learn</h1>
        <p className="text-muted text-lg max-w-lg mx-auto">A personal learning platform covering DSA, software engineering principles, and system design.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {tracks.map(({ track, to, accentColor, label }) => (
          <Link
            key={track.slug}
            to={to}
            className="bg-bg-card border border-border rounded-xl p-6 hover:border-accent hover:bg-bg-card-hover transition-all group"
          >
            <h2 className={`text-xl font-bold mb-2 ${accentColor} group-hover:opacity-90`}>{track.title}</h2>
            <p className="text-muted text-sm leading-relaxed mb-4">{track.tagline}</p>
            <span className="text-xs font-mono text-muted">{label}</span>
          </Link>
        ))}
      </div>
    </PageShell>
  )
}
```

- [ ] **Step 4: Run test to confirm it passes**

```bash
npx vitest run src/pages/Home.test.tsx
```

Expected: PASS

- [ ] **Step 5: Create `src/pages/TrackOverview.tsx`**

```tsx
import { Link, useParams } from 'react-router-dom'
import { PageShell } from '../components/layout/PageShell'
import { Breadcrumb } from '../components/layout/Breadcrumb'
import { dsaTrack, dsaLessonBySlug } from '../data/dsa'
import { principlesTrack, principlesLessonBySlug } from '../data/principles'
import { ddiaTrack, sdiTrack, dddTrack } from '../data/systemDesign'
import type { Track } from '../data/types'

const trackMap: Record<string, { track: Track; basePath: string }> = {
  dsa: { track: dsaTrack, basePath: '/dsa' },
  principles: { track: principlesTrack, basePath: '/principles' },
  ddia: { track: ddiaTrack, basePath: '/system-design/ddia' },
  sdi: { track: sdiTrack, basePath: '/system-design/sdi' },
  ddd: { track: dddTrack, basePath: '/system-design/ddd' },
}

interface TrackOverviewProps {
  trackSlug: string
}

export function TrackOverview({ trackSlug }: TrackOverviewProps) {
  const entry = trackMap[trackSlug]
  if (!entry) return <PageShell><p className="text-muted">Track not found.</p></PageShell>
  const { track, basePath } = entry

  return (
    <PageShell>
      <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: track.title }]} />
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-text mb-2">{track.title}</h1>
        <p className="text-muted">{track.tagline}</p>
      </div>

      {track.clusters ? (
        track.clusters.map((cluster) => (
          <div key={cluster.label} className="mb-10">
            <div className="mb-4">
              <span className="text-xs font-mono text-accent uppercase tracking-widest">{cluster.label}</span>
              <p className="text-muted text-sm mt-1">{cluster.description}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {cluster.lessonSlugs.map((slug) => {
                const lesson = track.lessons.find((l) => l.slug === slug)
                if (!lesson) return null
                return (
                  <Link key={slug} to={`${basePath}/${slug}`} className="bg-bg-card border border-border rounded-lg p-4 hover:border-accent hover:bg-bg-card-hover transition-all">
                    {lesson.lessonNumber !== undefined && (
                      <span className="font-mono text-accent text-xs">Pattern {String(lesson.lessonNumber).padStart(2, '0')}</span>
                    )}
                    <h3 className="font-semibold text-text mt-1 mb-1">{lesson.title}</h3>
                    <p className="text-muted text-xs leading-relaxed">{lesson.tagline}</p>
                  </Link>
                )
              })}
            </div>
          </div>
        ))
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {track.lessons.map((lesson) => (
            <Link key={lesson.slug} to={`${basePath}/${lesson.slug}`} className="bg-bg-card border border-border rounded-lg p-4 hover:border-accent hover:bg-bg-card-hover transition-all">
              {lesson.lessonNumber !== undefined && (
                <span className="font-mono text-accent text-xs">Lesson {String(lesson.lessonNumber).padStart(2, '0')}</span>
              )}
              <h3 className="font-semibold text-text mt-1 mb-1">{lesson.title}</h3>
              <p className="text-muted text-xs leading-relaxed">{lesson.tagline}</p>
            </Link>
          ))}
        </div>
      )}
    </PageShell>
  )
}
```

- [ ] **Step 6: Create `src/pages/LessonPage.tsx`**

```tsx
import { Link } from 'react-router-dom'
import { PageShell } from '../components/layout/PageShell'
import { Breadcrumb } from '../components/layout/Breadcrumb'
import { LessonHero } from '../components/lesson/LessonHero'
import { KeyConceptCard } from '../components/lesson/KeyConceptCard'
import { SectionBlock } from '../components/lesson/SectionBlock'
import type { Lesson } from '../data/types'

interface LessonPageProps {
  lesson: Lesson
  trackLabel: string
  trackPath: string
  lessonBasePath: string
}

export function LessonPage({ lesson, trackLabel, trackPath, lessonBasePath }: LessonPageProps) {
  return (
    <PageShell>
      <Breadcrumb items={[
        { label: 'Home', to: '/' },
        { label: trackLabel, to: trackPath },
        { label: lesson.title },
      ]} />

      <LessonHero lesson={lesson} />

      {lesson.keyConcepts.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
          {lesson.keyConcepts.map((concept) => (
            <KeyConceptCard key={concept.label} concept={concept} />
          ))}
        </div>
      )}

      {lesson.sections.map((section) => (
        <SectionBlock key={section.heading} section={section} />
      ))}

      <div className="flex justify-between pt-8 mt-8 border-t border-border">
        {lesson.prevLesson ? (
          <Link to={`${lessonBasePath}/${lesson.prevLesson}`} className="text-sm text-muted hover:text-text transition-colors">← Previous</Link>
        ) : <span />}
        {lesson.nextLesson && (
          <Link to={`${lessonBasePath}/${lesson.nextLesson}`} className="text-sm text-muted hover:text-text transition-colors">Next →</Link>
        )}
      </div>
    </PageShell>
  )
}
```

- [ ] **Step 7: Commit**

```bash
git add src/pages/
git commit -m "feat: add Home, TrackOverview, and LessonPage pages"
```

---

## Task 10: Routing

**Files:**
- Modify: `src/router.tsx`

- [ ] **Step 1: Replace `src/router.tsx` with full route tree**

```tsx
import { createBrowserRouter, useParams, Link } from 'react-router-dom'
import { Home } from './pages/Home'
import { TrackOverview } from './pages/TrackOverview'
import { LessonPage } from './pages/LessonPage'
import { PageShell } from './components/layout/PageShell'
import { dsaLessonBySlug } from './data/dsa'
import { principlesLessonBySlug } from './data/principles'
import { systemDesignLessonBySlug, systemDesignSubTracks } from './data/systemDesign'

function DsaLessonRoute() {
  const { lessonSlug = '' } = useParams()
  const lesson = dsaLessonBySlug[lessonSlug]
  if (!lesson) return <div className="p-8 text-muted">Lesson not found.</div>
  return <LessonPage lesson={lesson} trackLabel="DSA" trackPath="/dsa" lessonBasePath="/dsa" />
}

function PrinciplesLessonRoute() {
  const { lessonSlug = '' } = useParams()
  const lesson = principlesLessonBySlug[lessonSlug]
  if (!lesson) return <div className="p-8 text-muted">Lesson not found.</div>
  return <LessonPage lesson={lesson} trackLabel="Principles" trackPath="/principles" lessonBasePath="/principles" />
}

function SystemDesignLessonRoute({ subTrack }: { subTrack: string }) {
  const { lessonSlug = '' } = useParams()
  const lesson = systemDesignLessonBySlug[lessonSlug]
  if (!lesson) return <div className="p-8 text-muted">Lesson not found.</div>
  return <LessonPage lesson={lesson} trackLabel="System Design" trackPath="/system-design" lessonBasePath={`/system-design/${subTrack}`} />
}

export const router = createBrowserRouter([
  { path: '/', element: <Home /> },
  { path: '/dsa', element: <TrackOverview trackSlug="dsa" /> },
  { path: '/dsa/:lessonSlug', element: <DsaLessonRoute /> },
  { path: '/principles', element: <TrackOverview trackSlug="principles" /> },
  { path: '/principles/:lessonSlug', element: <PrinciplesLessonRoute /> },
  {
    path: '/system-design',
    element: <SystemDesignHub />,
  },
  { path: '/system-design/ddia', element: <TrackOverview trackSlug="ddia" /> },
  { path: '/system-design/ddia/:lessonSlug', element: <SystemDesignLessonRoute subTrack="ddia" /> },
  { path: '/system-design/sdi', element: <TrackOverview trackSlug="sdi" /> },
  { path: '/system-design/sdi/:lessonSlug', element: <SystemDesignLessonRoute subTrack="sdi" /> },
  { path: '/system-design/ddd', element: <TrackOverview trackSlug="ddd" /> },
  { path: '/system-design/ddd/:lessonSlug', element: <SystemDesignLessonRoute subTrack="ddd" /> },
])
```

Add the `SystemDesignHub` component inline in `router.tsx` (all imports are already at the top of the file):

```tsx
function SystemDesignHub() {
  return (
    <PageShell>
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-text mb-2">System Design</h1>
        <p className="text-muted">Three focused sub-tracks covering distributed systems, architecture, and domain modeling.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {systemDesignSubTracks.map((track) => (
          <Link key={track.slug} to={`/system-design/${track.slug}`} className="bg-bg-card border border-border rounded-xl p-6 hover:border-accent hover:bg-bg-card-hover transition-all">
            <h2 className="text-lg font-bold text-text mb-2">{track.title}</h2>
            <p className="text-muted text-sm leading-relaxed mb-3">{track.tagline}</p>
            <span className="font-mono text-xs text-muted">{track.lessons.length} lessons</span>
          </Link>
        ))}
      </div>
    </PageShell>
  )
}
```

- [ ] **Step 2: Verify TypeScript compiles and dev server loads all routes**

```bash
npx tsc --noEmit
npm run dev
```

Navigate to `/`, `/dsa`, `/dsa/sliding-window`, `/principles`, `/system-design`. Each should render without errors.

- [ ] **Step 3: Commit**

```bash
git add src/router.tsx
git commit -m "feat: add full client-side routing"
```

---

## Task 11: DSA Visualizers (Foundation — Lessons 01–05)

**Files:**
- Create: `src/components/visualizers/dsa/SlidingWindowVisualizer.tsx` through `DynamicProgrammingVisualizer.tsx`

**Pattern:** Every visualizer uses `useAnimationLoop` + D3 SVG rendering in `useEffect`. The complete `SlidingWindowVisualizer.tsx` below establishes the pattern. Apply it to the remaining 20 DSA visualizers by reading the D3 rendering logic from the corresponding source HTML.

- [ ] **Step 1: Create `src/components/visualizers/dsa/SlidingWindowVisualizer.tsx`**

Read source D3 code from `coding-concepts/dsa/01_sliding_window.html` (the `buildFixedSteps`, `buildVariableSteps`, `drawArr`, and `applyStep` functions). Port to React:

```tsx
import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../useAnimationLoop'
import { VisualizerControls } from '../VisualizerControls'
import type { VisualizerProps } from '../visualizerRegistry'

type WindowMode = 'fixed' | 'variable'

interface Step {
  left: number
  right: number
  highlight: number[]
  action: string
  windowValue: string
}

const DEFAULT_ARR = [3, 1, 2, 6, 4, 5, 8, 2]
const DEFAULT_K = 3

function buildFixedSteps(arr: number[], k: number): Step[] {
  const steps: Step[] = [{ left: 0, right: k - 1, highlight: Array.from({length: k}, (_, i) => i), action: 'Initial window', windowValue: String(arr.slice(0, k).reduce((a, b) => a + b, 0)) }]
  for (let r = k; r < arr.length; r++) {
    const l = r - k + 1
    const highlight = Array.from({length: k}, (_, i) => l + i)
    const sum = arr.slice(l, r + 1).reduce((a, b) => a + b, 0)
    steps.push({ left: l, right: r, highlight, action: `Slide: add arr[${r}]=${arr[r]}, remove arr[${r-k}]=${arr[r-k]}`, windowValue: String(sum) })
  }
  return steps
}

function buildVariableSteps(arr: number[]): Step[] {
  const steps: Step[] = []
  let left = 0
  let maxVal = -Infinity
  const freq = new Map<number, number>()
  for (let right = 0; right < arr.length; right++) {
    freq.set(arr[right], (freq.get(arr[right]) ?? 0) + 1)
    maxVal = Math.max(maxVal, arr[right])
    const windowMax = Math.max(...[...freq.keys()])
    steps.push({ left, right, highlight: Array.from({length: right - left + 1}, (_, i) => left + i), action: `right=${right}, left=${left}`, windowValue: String(right - left + 1) })
    while (freq.size > 2) {
      const lv = arr[left]
      freq.set(lv, (freq.get(lv) ?? 1) - 1)
      if (freq.get(lv) === 0) freq.delete(lv)
      left++
    }
  }
  return steps
}

export function SlidingWindowVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [mode, setMode] = useState<WindowMode>('fixed')
  const arr = DEFAULT_ARR

  const steps = mode === 'fixed' ? buildFixedSteps(arr, DEFAULT_K) : buildVariableSteps(arr)
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(steps.length - 1)

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const W = svgRef.current.parentElement?.offsetWidth ?? 600
    const cellW = Math.min(60, (W - 48) / arr.length)
    const startX = (W - arr.length * cellW) / 2
    const startY = 30

    arr.forEach((val, i) => {
      const x = startX + i * cellW
      const current = steps[step]
      const isHighlighted = current.highlight.includes(i)
      svg.append('rect').attr('x', x).attr('y', startY).attr('width', cellW - 4).attr('height', 44).attr('rx', 6)
        .attr('fill', isHighlighted ? 'rgba(74,222,128,0.18)' : '#161b22')
        .attr('stroke', isHighlighted ? '#4ade80' : '#30363d')
      svg.append('text').attr('x', x + (cellW - 4) / 2).attr('y', startY + 27).attr('text-anchor', 'middle')
        .attr('fill', isHighlighted ? '#4ade80' : '#e6edf3').attr('font-size', 14).attr('font-family', 'JetBrains Mono').text(val)
      svg.append('text').attr('x', x + (cellW - 4) / 2).attr('y', startY - 8).attr('text-anchor', 'middle')
        .attr('fill', '#8b949e').attr('font-size', 10).text(i)
    })

    const cur = steps[step]
    svg.append('text').attr('x', W / 2).attr('y', startY + 70).attr('text-anchor', 'middle')
      .attr('fill', '#8b949e').attr('font-size', 12).text(cur.action)
    svg.append('text').attr('x', W / 2).attr('y', startY + 88).attr('text-anchor', 'middle')
      .attr('fill', '#f59e0b').attr('font-size', 11).text(`Window value: ${cur.windowValue}`)
  }, [step, mode])

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <div className="flex gap-2 mb-4">
        <button onClick={() => { setMode('fixed'); reset() }} className={`px-3 py-1 text-xs rounded border transition-colors ${mode === 'fixed' ? 'border-green-400 text-green-400 bg-green-400/10' : 'border-border text-muted hover:border-accent'}`}>Fixed Window</button>
        <button onClick={() => { setMode('variable'); reset() }} className={`px-3 py-1 text-xs rounded border transition-colors ${mode === 'variable' ? 'border-purple-400 text-purple-400 bg-purple-400/10' : 'border-border text-muted hover:border-accent'}`}>Variable Window</button>
      </div>
      <svg ref={svgRef} className="w-full" height={110} />
      <VisualizerControls step={step} maxSteps={steps.length - 1} isPlaying={isPlaying} onStepForward={stepForward} onStepBack={stepBack} onReset={reset} onTogglePlay={togglePlay} onSpeedChange={setSpeed} />
    </div>
  )
}
```

- [ ] **Step 2: Create the remaining 4 Foundation visualizers**

For each: read the D3/animation logic from the source HTML, port it to a React component using the same pattern as `SlidingWindowVisualizer.tsx`.

| Component file | Source HTML | Visualizes |
|---|---|---|
| `src/components/visualizers/dsa/BinarySearchVisualizer.tsx` | `coding-concepts/dsa/02_binary_search.html` | Classic sorted array search + search-on-answer with lo/mid/hi markers |
| `src/components/visualizers/dsa/RecursionVisualizer.tsx` | `coding-concepts/dsa/03_recursion.html` | Call stack / recursion tree expansion step-by-step |
| `src/components/visualizers/dsa/MonotonicStackVisualizer.tsx` | `coding-concepts/dsa/04_monotonic_stack.html` | Stack push/pop with nearest-greater logic highlighted |
| `src/components/visualizers/dsa/DynamicProgrammingVisualizer.tsx` | `coding-concepts/dsa/05_dynamic_programming.html` | DP table fill-in with cell transitions animated |

- [ ] **Step 3: Commit**

```bash
git add src/components/visualizers/dsa/
git commit -m "feat: add DSA Foundation visualizers (01-05)"
```

---

## Task 12: DSA Visualizers (Core Toolkit — Lessons 06–13)

**Files:**
- Create: 8 visualizer components in `src/components/visualizers/dsa/`

- [ ] **Step 1: Create Core Toolkit visualizers**

For each: read D3 source from the listed HTML file, port to React following the `SlidingWindowVisualizer` pattern.

| Component file | Source HTML | Visualizes |
|---|---|---|
| `HeapVisualizer.tsx` | `coding-concepts/dsa/06_heap_priority_queue.html` | Binary heap tree with insert/extract-min animated |
| `BacktrackingVisualizer.tsx` | `coding-concepts/dsa/07_backtracking.html` | Choice tree expansion with pruning highlighted |
| `MixedMustDoVisualizer.tsx` | `coding-concepts/dsa/08_mixed_must_do.html` | Problem-pattern recognition overlay |
| `ArraysTwoPointersPrefixVisualizer.tsx` | `coding-concepts/dsa/09_arrays_two_pointers_prefix_sums.html` | Two pointer movement + prefix sum table |
| `HashingIntervalsSweepVisualizer.tsx` | `coding-concepts/dsa/10_hashing_intervals_sweep_line.html` | Interval overlap visualization with sweep line |
| `LinkedListsVisualizer.tsx` | `coding-concepts/dsa/11_linked_lists.html` | Node chain with pointer rewiring animated |
| `TreesBstVisualizer.tsx` | `coding-concepts/dsa/12_trees_bst.html` | BST traversal (in/pre/post) with node visit order |
| `TrieVisualizer.tsx` | `coding-concepts/dsa/13_trie.html` | Trie node insertion/search path highlighted |

- [ ] **Step 2: Commit**

```bash
git add src/components/visualizers/dsa/
git commit -m "feat: add DSA Core Toolkit visualizers (06-13)"
```

---

## Task 13: DSA Visualizers (Graphs — Lessons 14–18)

**Files:**
- Create: 5 visualizer components in `src/components/visualizers/dsa/`

- [ ] **Step 1: Create Graph visualizers**

| Component file | Source HTML | Visualizes |
|---|---|---|
| `GraphsBfsDfsVisualizer.tsx` | `coding-concepts/dsa/14_graphs_bfs_dfs.html` | Graph with BFS/DFS frontier expansion, visited nodes colored |
| `GraphsToposortVisualizer.tsx` | `coding-concepts/dsa/15_graphs_toposort.html` | DAG with indegree reduction and ordering steps |
| `GraphsShortestPathVisualizer.tsx` | `coding-concepts/dsa/16_graphs_shortest_path.html` | Dijkstra/BFS with distance labels updating per step |
| `GraphsMstVisualizer.tsx` | `coding-concepts/dsa/17_graphs_mst.html` | Kruskal edge selection with spanning tree growing |
| `UnionFindVisualizer.tsx` | `coding-concepts/dsa/18_union_find_dsu.html` | DSU forest with union/find operations animated |

- [ ] **Step 2: Commit**

```bash
git add src/components/visualizers/dsa/
git commit -m "feat: add DSA Graphs visualizers (14-18)"
```

---

## Task 14: DSA Visualizers (Edge Cases — Lessons 19–21)

**Files:**
- Create: 3 visualizer components in `src/components/visualizers/dsa/`

- [ ] **Step 1: Create Edge Case visualizers**

| Component file | Source HTML | Visualizes |
|---|---|---|
| `BitManipulationVisualizer.tsx` | `coding-concepts/dsa/19_bit_manipulation.html` | Binary representation with bit ops applied step-by-step |
| `StringAlgorithmsVisualizer.tsx` | `coding-concepts/dsa/20_string_algorithms_parsing.html` | String scan with pattern match or parse state highlighted |
| `DesignishVisualizer.tsx` | `coding-concepts/dsa/21_designish_lru_lfu_stream.html` | LRU cache node access order with eviction animated |

- [ ] **Step 2: Commit**

```bash
git add src/components/visualizers/dsa/
git commit -m "feat: add DSA Edge Cases visualizers (19-21)"
```

---

## Task 15: Principles Visualizers (Lessons 01–07)

**Files:**
- Create: 7 visualizer components in `src/components/visualizers/principles/`

- [ ] **Step 1: Create Principles visualizers**

For each: read the anime.js/D3 animation from the source HTML, port to React.

| Component file | Source HTML | Visualizes |
|---|---|---|
| `CleanCodeVisualizer.tsx` | `coding-concepts/principles/01_clean_code_fundamentals.html` | Before/after code comparison animated |
| `SolidPrinciplesVisualizer.tsx` | `coding-concepts/principles/02_solid_principles.html` | Class dependency diagram per SOLID principle |
| `DryKissYagniVisualizer.tsx` | `coding-concepts/principles/03_dry_kiss_yagni.html` | Code duplication → abstraction transformation |
| `OoDesignVisualizer.tsx` | `coding-concepts/principles/04_oo_design_principles.html` | Inheritance/composition graph |
| `CodeSmellsVisualizer.tsx` | `coding-concepts/principles/05_code_smells.html` | Code smell indicators highlighted on example code |
| `RefactoringPatternsVisualizer.tsx` | `coding-concepts/principles/06_refactoring_patterns.html` | Step-by-step refactoring transformation |
| `DefensiveAdvancedVisualizer.tsx` | `coding-concepts/principles/07_defensive_and_advanced.html` | Guard clause / defensive pattern flow diagram |

- [ ] **Step 2: Commit**

```bash
git add src/components/visualizers/principles/
git commit -m "feat: add Principles visualizers (01-07)"
```

---

## Task 16: System Design Visualizers (DDIA — 8 lessons)

**Files:**
- Create: 8 visualizer components in `src/components/visualizers/systemDesign/ddia/`

- [ ] **Step 1: Create DDIA visualizers**

| Component file | Source HTML | Visualizes |
|---|---|---|
| `ReliabilityScalabilityVisualizer.tsx` | `system-design-concepts/data-intensive-application/01_reliability_scalability.html` | Load/replication diagram |
| `DataModelsVisualizer.tsx` | `…/02_data_models.html` | Relational vs document vs graph model |
| `StorageRetrievalVisualizer.tsx` | `…/03_storage_retrieval_encoding.html` | LSM tree / B-tree write path |
| `ReplicationVisualizer.tsx` | `…/04_replication.html` | Leader/follower replication lag animated |
| `PartitioningVisualizer.tsx` | `…/05_partitioning.html` | Hash and range partition distribution |
| `TransactionsVisualizer.tsx` | `…/06_transactions.html` | Isolation level anomaly diagram |
| `DistributedProblemsVisualizer.tsx` | `…/07_distributed_problems_consensus.html` | Raft/Paxos consensus round animated |
| `BatchStreamVisualizer.tsx` | `…/08_batch_stream_future.html` | Lambda/Kappa architecture data flow |

- [ ] **Step 2: Commit**

```bash
git add src/components/visualizers/systemDesign/ddia/
git commit -m "feat: add DDIA system design visualizers (01-08)"
```

---

## Task 17: System Design Visualizers (SDI — 11 lessons)

**Files:**
- Create: 11 visualizer components in `src/components/visualizers/systemDesign/sdi/`

- [ ] **Step 1: Create SDI visualizers**

| Component file | Source HTML | Visualizes |
|---|---|---|
| `ScalingFundamentalsVisualizer.tsx` | `system-design-concepts/system-design-interview/01_scaling_fundamentals.html` | Vertical vs horizontal scaling diagram |
| `CoreDistributedSystemsVisualizer.tsx` | `…/02_core_distributed_systems.html` | CAP theorem Venn + consistency models |
| `RateLimiterVisualizer.tsx` | `…/03_rate_limiter_and_id_gen.html` | Token bucket / sliding window rate counter |
| `StorageSearchVisualizer.tsx` | `…/04_storage_and_search.html` | Inverted index construction animated |
| `FeedsMessagingVisualizer.tsx` | `…/05_feeds_and_messaging.html` | Fan-out on write vs read diagram |
| `VideoObjectStorageVisualizer.tsx` | `…/06_video_and_object_storage.html` | CDN cache hit/miss flow |
| `GeoRealtimeVisualizer.tsx` | `…/07_geo_and_realtime.html` | Geohash quadrant map |
| `DataPipelinesVisualizer.tsx` | `…/08_data_pipelines.html` | Kafka partition consumer-group flow |
| `FinancialSystemsVisualizer.tsx` | `…/09_financial_systems.html` | Double-entry ledger transaction diagram |
| `InterviewFoundationsVisualizer.tsx` | `…/10_interview_foundations.html` | System design interview framework flowchart |
| `EmailLeaderboardVisualizer.tsx` | `…/11_email_and_leaderboard.html` | Leaderboard sorted-set update animated |

- [ ] **Step 2: Commit**

```bash
git add src/components/visualizers/systemDesign/sdi/
git commit -m "feat: add SDI system design visualizers (01-11)"
```

---

## Task 18: System Design Visualizers (DDD — 5 lessons)

**Files:**
- Create: 5 visualizer components in `src/components/visualizers/systemDesign/ddd/`

- [ ] **Step 1: Create DDD visualizers**

| Component file | Source HTML | Visualizes |
|---|---|---|
| `BuildingBlocksVisualizer.tsx` | `system-design-concepts/domain-driven-design/01_building_blocks.html` | Entity/Value Object/Aggregate relationship diagram |
| `BoundedContextsVisualizer.tsx` | `…/02_bounded_contexts.html` | Context map with integration patterns |
| `DomainEventsVisualizer.tsx` | `…/03_domain_events.html` | Event flow from command → domain event → handler |
| `ArchitecturalPatternsVisualizer.tsx` | `…/04_architectural_patterns.html` | Layered / hexagonal / CQRS architecture diagram |
| `DddInPracticeVisualizer.tsx` | `…/05_ddd_in_practice.html` | Ubiquitous language → code mapping |

- [ ] **Step 2: Commit**

```bash
git add src/components/visualizers/systemDesign/ddd/
git commit -m "feat: add DDD system design visualizers (01-05)"
```

---

## Task 19: Wire the Visualizer Registry

**Files:**
- Modify: `src/components/visualizers/visualizerRegistry.ts`

- [ ] **Step 1: Replace registry with all visualizer registrations**

```ts
import type { ComponentType } from 'react'
import { lazy } from 'react'

export interface VisualizerProps {
  data?: unknown
}

type LazyComponent = ComponentType<VisualizerProps>

const registry = new Map<string, LazyComponent>([
  ['SlidingWindowVisualizer', lazy(() => import('./dsa/SlidingWindowVisualizer').then(m => ({ default: m.SlidingWindowVisualizer })))],
  ['BinarySearchVisualizer', lazy(() => import('./dsa/BinarySearchVisualizer').then(m => ({ default: m.BinarySearchVisualizer })))],
  ['RecursionVisualizer', lazy(() => import('./dsa/RecursionVisualizer').then(m => ({ default: m.RecursionVisualizer })))],
  ['MonotonicStackVisualizer', lazy(() => import('./dsa/MonotonicStackVisualizer').then(m => ({ default: m.MonotonicStackVisualizer })))],
  ['DynamicProgrammingVisualizer', lazy(() => import('./dsa/DynamicProgrammingVisualizer').then(m => ({ default: m.DynamicProgrammingVisualizer })))],
  ['HeapVisualizer', lazy(() => import('./dsa/HeapVisualizer').then(m => ({ default: m.HeapVisualizer })))],
  ['BacktrackingVisualizer', lazy(() => import('./dsa/BacktrackingVisualizer').then(m => ({ default: m.BacktrackingVisualizer })))],
  ['MixedMustDoVisualizer', lazy(() => import('./dsa/MixedMustDoVisualizer').then(m => ({ default: m.MixedMustDoVisualizer })))],
  ['ArraysTwoPointersPrefixVisualizer', lazy(() => import('./dsa/ArraysTwoPointersPrefixVisualizer').then(m => ({ default: m.ArraysTwoPointersPrefixVisualizer })))],
  ['HashingIntervalsSweepVisualizer', lazy(() => import('./dsa/HashingIntervalsSweepVisualizer').then(m => ({ default: m.HashingIntervalsSweepVisualizer })))],
  ['LinkedListsVisualizer', lazy(() => import('./dsa/LinkedListsVisualizer').then(m => ({ default: m.LinkedListsVisualizer })))],
  ['TreesBstVisualizer', lazy(() => import('./dsa/TreesBstVisualizer').then(m => ({ default: m.TreesBstVisualizer })))],
  ['TrieVisualizer', lazy(() => import('./dsa/TrieVisualizer').then(m => ({ default: m.TrieVisualizer })))],
  ['GraphsBfsDfsVisualizer', lazy(() => import('./dsa/GraphsBfsDfsVisualizer').then(m => ({ default: m.GraphsBfsDfsVisualizer })))],
  ['GraphsToposortVisualizer', lazy(() => import('./dsa/GraphsToposortVisualizer').then(m => ({ default: m.GraphsToposortVisualizer })))],
  ['GraphsShortestPathVisualizer', lazy(() => import('./dsa/GraphsShortestPathVisualizer').then(m => ({ default: m.GraphsShortestPathVisualizer })))],
  ['GraphsMstVisualizer', lazy(() => import('./dsa/GraphsMstVisualizer').then(m => ({ default: m.GraphsMstVisualizer })))],
  ['UnionFindVisualizer', lazy(() => import('./dsa/UnionFindVisualizer').then(m => ({ default: m.UnionFindVisualizer })))],
  ['BitManipulationVisualizer', lazy(() => import('./dsa/BitManipulationVisualizer').then(m => ({ default: m.BitManipulationVisualizer })))],
  ['StringAlgorithmsVisualizer', lazy(() => import('./dsa/StringAlgorithmsVisualizer').then(m => ({ default: m.StringAlgorithmsVisualizer })))],
  ['DesignishVisualizer', lazy(() => import('./dsa/DesignishVisualizer').then(m => ({ default: m.DesignishVisualizer })))],
  ['CleanCodeVisualizer', lazy(() => import('./principles/CleanCodeVisualizer').then(m => ({ default: m.CleanCodeVisualizer })))],
  ['SolidPrinciplesVisualizer', lazy(() => import('./principles/SolidPrinciplesVisualizer').then(m => ({ default: m.SolidPrinciplesVisualizer })))],
  ['DryKissYagniVisualizer', lazy(() => import('./principles/DryKissYagniVisualizer').then(m => ({ default: m.DryKissYagniVisualizer })))],
  ['OoDesignVisualizer', lazy(() => import('./principles/OoDesignVisualizer').then(m => ({ default: m.OoDesignVisualizer })))],
  ['CodeSmellsVisualizer', lazy(() => import('./principles/CodeSmellsVisualizer').then(m => ({ default: m.CodeSmellsVisualizer })))],
  ['RefactoringPatternsVisualizer', lazy(() => import('./principles/RefactoringPatternsVisualizer').then(m => ({ default: m.RefactoringPatternsVisualizer })))],
  ['DefensiveAdvancedVisualizer', lazy(() => import('./principles/DefensiveAdvancedVisualizer').then(m => ({ default: m.DefensiveAdvancedVisualizer })))],
  ['ReliabilityScalabilityVisualizer', lazy(() => import('./systemDesign/ddia/ReliabilityScalabilityVisualizer').then(m => ({ default: m.ReliabilityScalabilityVisualizer })))],
  ['DataModelsVisualizer', lazy(() => import('./systemDesign/ddia/DataModelsVisualizer').then(m => ({ default: m.DataModelsVisualizer })))],
  ['StorageRetrievalVisualizer', lazy(() => import('./systemDesign/ddia/StorageRetrievalVisualizer').then(m => ({ default: m.StorageRetrievalVisualizer })))],
  ['ReplicationVisualizer', lazy(() => import('./systemDesign/ddia/ReplicationVisualizer').then(m => ({ default: m.ReplicationVisualizer })))],
  ['PartitioningVisualizer', lazy(() => import('./systemDesign/ddia/PartitioningVisualizer').then(m => ({ default: m.PartitioningVisualizer })))],
  ['TransactionsVisualizer', lazy(() => import('./systemDesign/ddia/TransactionsVisualizer').then(m => ({ default: m.TransactionsVisualizer })))],
  ['DistributedProblemsVisualizer', lazy(() => import('./systemDesign/ddia/DistributedProblemsVisualizer').then(m => ({ default: m.DistributedProblemsVisualizer })))],
  ['BatchStreamVisualizer', lazy(() => import('./systemDesign/ddia/BatchStreamVisualizer').then(m => ({ default: m.BatchStreamVisualizer })))],
  ['ScalingFundamentalsVisualizer', lazy(() => import('./systemDesign/sdi/ScalingFundamentalsVisualizer').then(m => ({ default: m.ScalingFundamentalsVisualizer })))],
  ['CoreDistributedSystemsVisualizer', lazy(() => import('./systemDesign/sdi/CoreDistributedSystemsVisualizer').then(m => ({ default: m.CoreDistributedSystemsVisualizer })))],
  ['RateLimiterVisualizer', lazy(() => import('./systemDesign/sdi/RateLimiterVisualizer').then(m => ({ default: m.RateLimiterVisualizer })))],
  ['StorageSearchVisualizer', lazy(() => import('./systemDesign/sdi/StorageSearchVisualizer').then(m => ({ default: m.StorageSearchVisualizer })))],
  ['FeedsMessagingVisualizer', lazy(() => import('./systemDesign/sdi/FeedsMessagingVisualizer').then(m => ({ default: m.FeedsMessagingVisualizer })))],
  ['VideoObjectStorageVisualizer', lazy(() => import('./systemDesign/sdi/VideoObjectStorageVisualizer').then(m => ({ default: m.VideoObjectStorageVisualizer })))],
  ['GeoRealtimeVisualizer', lazy(() => import('./systemDesign/sdi/GeoRealtimeVisualizer').then(m => ({ default: m.GeoRealtimeVisualizer })))],
  ['DataPipelinesVisualizer', lazy(() => import('./systemDesign/sdi/DataPipelinesVisualizer').then(m => ({ default: m.DataPipelinesVisualizer })))],
  ['FinancialSystemsVisualizer', lazy(() => import('./systemDesign/sdi/FinancialSystemsVisualizer').then(m => ({ default: m.FinancialSystemsVisualizer })))],
  ['InterviewFoundationsVisualizer', lazy(() => import('./systemDesign/sdi/InterviewFoundationsVisualizer').then(m => ({ default: m.InterviewFoundationsVisualizer })))],
  ['EmailLeaderboardVisualizer', lazy(() => import('./systemDesign/sdi/EmailLeaderboardVisualizer').then(m => ({ default: m.EmailLeaderboardVisualizer })))],
  ['BuildingBlocksVisualizer', lazy(() => import('./systemDesign/ddd/BuildingBlocksVisualizer').then(m => ({ default: m.BuildingBlocksVisualizer })))],
  ['BoundedContextsVisualizer', lazy(() => import('./systemDesign/ddd/BoundedContextsVisualizer').then(m => ({ default: m.BoundedContextsVisualizer })))],
  ['DomainEventsVisualizer', lazy(() => import('./systemDesign/ddd/DomainEventsVisualizer').then(m => ({ default: m.DomainEventsVisualizer })))],
  ['ArchitecturalPatternsVisualizer', lazy(() => import('./systemDesign/ddd/ArchitecturalPatternsVisualizer').then(m => ({ default: m.ArchitecturalPatternsVisualizer })))],
  ['DddInPracticeVisualizer', lazy(() => import('./systemDesign/ddd/DddInPracticeVisualizer').then(m => ({ default: m.DddInPracticeVisualizer })))],
])

export function getVisualizer(key: string): LazyComponent | null {
  return registry.get(key) ?? null
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/visualizers/visualizerRegistry.ts
git commit -m "feat: wire all 51 visualizers into registry"
```

---

## Task 20: Final Integration Test + Build

- [ ] **Step 1: Run full test suite**

```bash
npx vitest run
```

Expected: All tests pass.

- [ ] **Step 2: Run production build**

```bash
npm run build
```

Expected: Build completes with no errors. Check `dist/` was created.

- [ ] **Step 3: Smoke-test the production build**

```bash
npm run preview
```

Navigate to:
- `/` — Home page renders 3 track cards
- `/dsa` — DSA overview with 4 cluster sections and 21 lesson cards
- `/dsa/sliding-window` — Lesson renders with hero, key concepts, sections, and visualizer loads
- `/principles` — 7 lesson cards
- `/system-design` — 3 sub-track cards
- `/system-design/ddia/ddia-reliability-scalability` — Lesson renders

- [ ] **Step 4: Final commit**

```bash
git add -A
git commit -m "feat: complete React learning site with all tracks, lessons, and visualizers"
```
