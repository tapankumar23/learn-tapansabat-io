import type { Track } from '../../types'
import { buildingBlocks } from './buildingBlocks'
import { boundedContexts } from './boundedContexts'
import { domainEvents } from './domainEvents'
import { architecturalPatterns } from './architecturalPatterns'
import { dddInPractice } from './dddInPractice'

export const dddTrack: Track = {
  slug: 'ddd',
  title: 'Domain-Driven Design',
  tagline: 'Tactical patterns (entities, aggregates, value objects) and strategic patterns (bounded contexts, context maps) for aligning software with business domains.',
  lessons: [buildingBlocks, boundedContexts, domainEvents, architecturalPatterns, dddInPractice],
}

export const dddLessonBySlug = Object.fromEntries(dddTrack.lessons.map((l) => [l.slug, l]))
