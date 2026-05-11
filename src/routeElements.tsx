import { Link, useParams } from 'react-router-dom'
import { PageShell } from './components/layout/PageShell'
import { Seo } from './components/seo/Seo'
import { createCollectionPageJsonLd } from './components/seo/seoUtils'
import { dsaLessonBySlug } from './data/dsa'
import { principlesLessonBySlug } from './data/principles'
import { systemDesignLessonBySlug, systemDesignSubTracks } from './data/systemDesign'
import { LessonPage } from './pages/LessonPage'

export function DsaLessonRoute() {
  const { lessonSlug = '' } = useParams()
  const lesson = dsaLessonBySlug[lessonSlug]
  if (!lesson) return <div className="p-8 text-muted">Lesson not found.</div>
  return <LessonPage lesson={lesson} trackLabel="Problem Solving" trackPath="/dsa" lessonBasePath="/dsa" />
}

export function PrinciplesLessonRoute() {
  const { lessonSlug = '' } = useParams()
  const lesson = principlesLessonBySlug[lessonSlug]
  if (!lesson) return <div className="p-8 text-muted">Lesson not found.</div>
  return <LessonPage lesson={lesson} trackLabel="Coding Principles" trackPath="/principles" lessonBasePath="/principles" />
}

export function SystemDesignLessonRoute({ subTrack }: { subTrack: string }) {
  const { lessonSlug = '' } = useParams()
  const lesson = systemDesignLessonBySlug[lessonSlug]
  if (!lesson) return <div className="p-8 text-muted">Lesson not found.</div>
  return <LessonPage lesson={lesson} trackLabel="System Design" trackPath="/system-design" lessonBasePath={`/system-design/${subTrack}`} />
}

export function SystemDesignHub() {
  const description =
    'Browse the full system design curriculum covering Designing Data-Intensive Applications, system design interview case studies, and domain-driven design.'
  const jsonLd = createCollectionPageJsonLd({
    name: 'System Design',
    description,
    path: '/system-design',
    items: systemDesignSubTracks.map((track) => ({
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
        {systemDesignSubTracks.map((track) => (
          <Link key={track.slug} to={`/system-design/${track.slug}`} className="bg-bg-card border border-border rounded-xl p-6 hover:border-accent hover:bg-bg-card-hover transition-all">
            <h2 className="text-lg font-bold text-text mb-2">{track.title}</h2>
            <p className="text-muted text-sm leading-relaxed mb-3">{track.tagline}</p>
            <span className="font-mono text-xs text-muted">{track.lessons.length} lessons</span>
          </Link>
        ))}
      </section>
    </PageShell>
  )
}
