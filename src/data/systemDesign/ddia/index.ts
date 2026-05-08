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
  tagline: 'Core concepts from Kleppmann: reliability, replication, consensus, and stream processing.',
  lessons: [reliabilityScalability, dataModels, storageRetrieval, replication, partitioning, transactions, distributedProblems, batchStream],
}

export const ddiaLessonBySlug = Object.fromEntries(ddiaTrack.lessons.map((l) => [l.slug, l]))
