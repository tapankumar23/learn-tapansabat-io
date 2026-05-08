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
