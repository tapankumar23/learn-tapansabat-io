export interface HomeTrackCard {
  slug: string
  title: string
  tagline: string
  to: string
  accentColor: string
  label: string
}

export interface SystemDesignTrackCard {
  slug: string
  title: string
  tagline: string
  lessonsCount: number
}

export const homeTrackCards: HomeTrackCard[] = [
  {
    slug: 'dsa',
    title: 'Problem Solving',
    tagline: '21 patterns, from sliding window to design-ish — every topic that appears in MANG interviews.',
    to: '/dsa',
    accentColor: 'text-green',
    label: '21 lessons · Java',
  },
  {
    slug: 'principles',
    title: 'Coding Principles',
    tagline: 'Clean code, SOLID, DRY/KISS/YAGNI, OO design, code smells, and refactoring — the craft behind maintainable software.',
    to: '/principles',
    accentColor: 'text-accent',
    label: '7 lessons',
  },
  {
    slug: 'system-design',
    title: 'System Design',
    tagline: 'DDIA, System Design Interview, and Domain-Driven Design.',
    to: '/system-design',
    accentColor: 'text-accent',
    label: '24 lessons across 3 sub-tracks',
  },
]

export const systemDesignTrackCards: SystemDesignTrackCard[] = [
  {
    slug: 'ddia',
    title: 'Designing Data-Intensive Applications',
    tagline: 'Core concepts from Kleppmann: reliability, replication, consensus, and stream processing.',
    lessonsCount: 8,
  },
  {
    slug: 'sdi',
    title: 'System Design Interview',
    tagline: 'Scaling fundamentals to real-world case studies — 11 modules covering every major system design interview topic.',
    lessonsCount: 11,
  },
  {
    slug: 'ddd',
    title: 'Domain-Driven Design',
    tagline: 'Complete coverage of Eric Evans\' Blue Book — tactical patterns, strategic design, distillation, and large-scale structure.',
    lessonsCount: 10,
  },
]
