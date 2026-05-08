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
