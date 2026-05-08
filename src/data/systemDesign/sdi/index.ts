import type { Track } from '../../types'
import { scalingFundamentals } from './scalingFundamentals'
import { coreDistributedSystems } from './coreDistributedSystems'
import { rateLimiter } from './rateLimiter'
import { storageSearch } from './storageSearch'
import { feedsMessaging } from './feedsMessaging'
import { videoObjectStorage } from './videoObjectStorage'
import { geoRealtime } from './geoRealtime'
import { dataPipelines } from './dataPipelines'
import { financialSystems } from './financialSystems'
import { interviewFoundations } from './interviewFoundations'
import { emailLeaderboard } from './emailLeaderboard'

export const sdiTrack: Track = {
  slug: 'sdi',
  title: 'System Design Interview',
  tagline: 'Scaling fundamentals to real-world case studies — 11 modules covering every major system design interview topic.',
  lessons: [
    scalingFundamentals,
    coreDistributedSystems,
    rateLimiter,
    storageSearch,
    feedsMessaging,
    videoObjectStorage,
    geoRealtime,
    dataPipelines,
    financialSystems,
    interviewFoundations,
    emailLeaderboard,
  ],
}

export const sdiLessonBySlug = Object.fromEntries(sdiTrack.lessons.map((l) => [l.slug, l]))
