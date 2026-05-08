import type { Track, TrackCluster } from '../types'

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

export const dsaClusters: TrackCluster[] = [
  {
    label: 'Foundation',
    description: 'Core algorithmic primitives every engineer must internalize.',
    lessonSlugs: [
      'sliding-window',
      'binary-search',
      'recursion',
      'monotonic-stack',
      'dynamic-programming',
    ],
  },
  {
    label: 'Core Toolkit',
    description: 'The eight patterns that cover 80% of MANG interview problems.',
    lessonSlugs: [
      'heap',
      'backtracking',
      'mixed-must-do',
      'arrays-two-pointers-prefix',
      'hashing-intervals-sweep',
      'linked-lists',
      'trees-bst',
      'trie',
    ],
  },
  {
    label: 'Graphs',
    description: 'Graph traversal, ordering, shortest paths, spanning trees, and connectivity.',
    lessonSlugs: [
      'graphs-bfs-dfs',
      'graphs-toposort',
      'graphs-shortest-path',
      'graphs-mst',
      'union-find',
    ],
  },
  {
    label: 'Edge Cases',
    description: 'Bit tricks, string algorithms, and data-structure design problems.',
    lessonSlugs: [
      'bit-manipulation',
      'string-algorithms',
      'designish',
    ],
  },
]

export const dsaTrack: Track = {
  slug: 'dsa',
  title: 'Data Structures & Algorithms',
  tagline: '21 patterns, from sliding window to design-ish — every topic that appears in MANG interviews.',
  lessons: [
    slidingWindow,
    binarySearch,
    recursion,
    monotonicStack,
    dynamicProgramming,
    heap,
    backtracking,
    mixedMustDo,
    arraysTwoPointersPrefix,
    hashingIntervalsSweep,
    linkedLists,
    treesBst,
    trie,
    graphsBfsDfs,
    graphsToposort,
    graphsShortestPath,
    graphsMst,
    unionFind,
    bitManipulation,
    stringAlgorithms,
    designish,
  ],
  clusters: dsaClusters,
}

export const dsaLessonBySlug = Object.fromEntries(
  dsaTrack.lessons.map((l) => [l.slug, l]),
)
