import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PageShell } from './components/layout/PageShell'
import { Seo } from './components/seo/Seo'
import { createCollectionPageJsonLd } from './components/seo/seoUtils'
import { systemDesignTrackCards } from './data/siteCatalog'
import type { Lesson, Track } from './data/types'
import { LessonPage } from './pages/LessonPage'
import { TrackOverview } from './pages/TrackOverview'

interface TrackEntry {
  track: Track
  basePath: string
}

function LoadingState({ label }: { label: string }) {
  return (
    <PageShell>
      <div className="py-16 text-muted">{label}</div>
    </PageShell>
  )
}

async function loadTrackEntry(trackSlug: string): Promise<TrackEntry | null> {
  switch (trackSlug) {
    case 'dsa': {
      const { dsaTrack } = await import('./data/dsa')
      return { track: dsaTrack, basePath: '/dsa' }
    }
    case 'principles': {
      const { principlesTrack } = await import('./data/principles')
      return { track: principlesTrack, basePath: '/principles' }
    }
    case 'ddia': {
      const { ddiaTrack } = await import('./data/systemDesign/ddia')
      return { track: ddiaTrack, basePath: '/system-design/ddia' }
    }
    case 'sdi': {
      const { sdiTrack } = await import('./data/systemDesign/sdi')
      return { track: sdiTrack, basePath: '/system-design/sdi' }
    }
    case 'ddd': {
      const { dddTrack } = await import('./data/systemDesign/ddd')
      return { track: dddTrack, basePath: '/system-design/ddd' }
    }
    default:
      return null
  }
}

async function loadLesson(options: { trackSlug: 'dsa' | 'principles' | 'ddia' | 'sdi' | 'ddd'; lessonSlug: string }): Promise<Lesson | null> {
  const { trackSlug, lessonSlug } = options

  switch (trackSlug) {
    case 'dsa': {
      const { dsaLessonBySlug } = await import('./data/dsa')
      return dsaLessonBySlug[lessonSlug] ?? null
    }
    case 'principles': {
      const { principlesLessonBySlug } = await import('./data/principles')
      return principlesLessonBySlug[lessonSlug] ?? null
    }
    case 'ddia': {
      const { ddiaLessonBySlug } = await import('./data/systemDesign/ddia')
      return ddiaLessonBySlug[lessonSlug] ?? null
    }
    case 'sdi': {
      const { sdiLessonBySlug } = await import('./data/systemDesign/sdi')
      return sdiLessonBySlug[lessonSlug] ?? null
    }
    case 'ddd': {
      const { dddLessonBySlug } = await import('./data/systemDesign/ddd')
      return dddLessonBySlug[lessonSlug] ?? null
    }
    default:
      return null
  }
}

function AsyncTrackOverview({ trackSlug }: { trackSlug: 'dsa' | 'principles' | 'ddia' | 'sdi' | 'ddd' }) {
  const [entry, setEntry] = useState<TrackEntry | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let active = true

    setIsLoading(true)
    setEntry(null)

    loadTrackEntry(trackSlug).then((loadedEntry) => {
      if (!active) return
      setEntry(loadedEntry)
      setIsLoading(false)
    })

    return () => {
      active = false
    }
  }, [trackSlug])

  if (isLoading) return <LoadingState label="Loading track..." />
  if (!entry) return <LoadingState label="Track not found." />

  return <TrackOverview track={entry.track} basePath={entry.basePath} />
}

function AsyncLessonRoute({
  trackSlug,
  trackLabel,
  trackPath,
  lessonBasePath,
}: {
  trackSlug: 'dsa' | 'principles' | 'ddia' | 'sdi' | 'ddd'
  trackLabel: string
  trackPath: string
  lessonBasePath: string
}) {
  const { lessonSlug = '' } = useParams()
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let active = true

    setIsLoading(true)
    setLesson(null)

    loadLesson({ trackSlug, lessonSlug }).then((loadedLesson) => {
      if (!active) return
      setLesson(loadedLesson)
      setIsLoading(false)
    })

    return () => {
      active = false
    }
  }, [lessonSlug, trackSlug])

  if (isLoading) return <LoadingState label="Loading lesson..." />
  if (!lesson) return <div className="p-8 text-muted">Lesson not found.</div>

  return <LessonPage lesson={lesson} trackLabel={trackLabel} trackPath={trackPath} lessonBasePath={lessonBasePath} />
}

export function DsaLessonRoute() {
  return <AsyncLessonRoute trackSlug="dsa" trackLabel="Problem Solving" trackPath="/dsa" lessonBasePath="/dsa" />
}

export function PrinciplesLessonRoute() {
  return <AsyncLessonRoute trackSlug="principles" trackLabel="Coding Principles" trackPath="/principles" lessonBasePath="/principles" />
}

export function SystemDesignLessonRoute({ subTrack }: { subTrack: string }) {
  return (
    <AsyncLessonRoute
      trackSlug={subTrack as 'ddia' | 'sdi' | 'ddd'}
      trackLabel="System Design"
      trackPath="/system-design"
      lessonBasePath={`/system-design/${subTrack}`}
    />
  )
}

export function DsaTrackRoute() {
  return <AsyncTrackOverview trackSlug="dsa" />
}

export function PrinciplesTrackRoute() {
  return <AsyncTrackOverview trackSlug="principles" />
}

export function DdiaTrackRoute() {
  return <AsyncTrackOverview trackSlug="ddia" />
}

export function SdiTrackRoute() {
  return <AsyncTrackOverview trackSlug="sdi" />
}

export function DddTrackRoute() {
  return <AsyncTrackOverview trackSlug="ddd" />
}

export function SystemDesignHub() {
  const description =
    'Browse the full system design curriculum covering Designing Data-Intensive Applications, system design interview case studies, and domain-driven design.'
  const jsonLd = createCollectionPageJsonLd({
    name: 'System Design',
    description,
    path: '/system-design',
    items: systemDesignTrackCards.map((track) => ({
      name: track.title,
      path: `/system-design/${track.slug}`,
    })),
  })

  return (
    <PageShell>
      <Seo
        title="System Design"
        description={description}
        keywords={['distributed systems', 'ddia', 'domain-driven design', 'system design interview']}
        path="/system-design"
        jsonLd={jsonLd}
      />
      <header className="mb-10">
        <h1 className="text-3xl font-bold text-text mb-2">System Design</h1>
        <p className="text-muted max-w-3xl leading-relaxed">
          Three focused sub-tracks covering distributed systems, architecture, and domain modeling.
        </p>
        <p className="text-sm text-muted mt-4 max-w-3xl leading-relaxed">
          Start with a sub-track based on your goal: foundational distributed systems from DDIA, practical system design interview patterns,
          or domain-driven design concepts for modeling complex software systems.
        </p>
      </header>
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6" aria-label="System design sub-tracks">
        {systemDesignTrackCards.map((track) => (
          <Link key={track.slug} to={`/system-design/${track.slug}`} className="bg-bg-card border border-border rounded-xl p-6 hover:border-accent hover:bg-bg-card-hover transition-all">
            <h2 className="text-lg font-bold text-text mb-2">{track.title}</h2>
            <p className="text-muted text-sm leading-relaxed mb-3">{track.tagline}</p>
            <span className="font-mono text-xs text-muted">{track.lessonsCount} lessons</span>
          </Link>
        ))}
      </section>
    </PageShell>
  )
}
