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
