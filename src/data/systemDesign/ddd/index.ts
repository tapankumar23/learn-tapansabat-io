import type { Track, TrackCluster } from '../../types'
import { knowledgeCrunching } from './knowledgeCrunching'
import { buildingBlocks } from './buildingBlocks'
import { boundedContexts } from './boundedContexts'
import { domainEvents } from './domainEvents'
import { implicitConcepts } from './implicitConcepts'
import { suppleDesign } from './suppleDesign'
import { architecturalPatterns } from './architecturalPatterns'
import { distillation } from './distillation'
import { largeScaleStructure } from './largeScaleStructure'
import { dddInPractice } from './dddInPractice'

export const dddClusters: TrackCluster[] = [
  {
    label: 'Foundations',
    description: 'How domain models emerge through collaboration, and the core tactical patterns for expressing them in code.',
    lessonSlugs: [
      'ddd-knowledge-crunching',
      'ddd-building-blocks',
      'ddd-bounded-contexts',
      'ddd-domain-events',
    ],
  },
  {
    label: 'Model Refinement',
    description: 'Mining implicit concepts from the domain language and designing models that are a pleasure to use and safely extend.',
    lessonSlugs: [
      'ddd-implicit-concepts',
      'ddd-supple-design',
    ],
  },
  {
    label: 'Architecture & Strategy',
    description: 'Hexagonal architecture, CQRS, event sourcing, distillation of the core domain, and large-scale structure for complex systems.',
    lessonSlugs: [
      'ddd-architectural-patterns',
      'ddd-distillation',
      'ddd-large-scale-structure',
      'ddd-in-practice',
    ],
  },
]

export const dddTrack: Track = {
  slug: 'ddd',
  title: 'Domain-Driven Design',
  tagline: 'Complete coverage of Eric Evans\' Blue Book — from knowledge crunching and tactical patterns to strategic design, distillation, and large-scale structure.',
  lessons: [
    knowledgeCrunching,
    buildingBlocks,
    boundedContexts,
    domainEvents,
    implicitConcepts,
    suppleDesign,
    architecturalPatterns,
    distillation,
    largeScaleStructure,
    dddInPractice,
  ],
  clusters: dddClusters,
}

export const dddLessonBySlug = Object.fromEntries(dddTrack.lessons.map((l) => [l.slug, l]))
