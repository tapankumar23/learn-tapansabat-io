import { Link } from 'react-router-dom'
import { PageShell } from '../components/layout/PageShell'
import { Breadcrumb } from '../components/layout/Breadcrumb'
import { Seo } from '../components/seo/Seo'
import { dsaTrack } from '../data/dsa'
import { principlesTrack } from '../data/principles'
import { ddiaTrack, sdiTrack, dddTrack } from '../data/systemDesign'
import type { Track } from '../data/types'
import { createBreadcrumbJsonLd, createCourseJsonLd } from '../components/seo/seoUtils'

const trackMap: Record<string, { track: Track; basePath: string }> = {
  dsa: { track: dsaTrack, basePath: '/dsa' },
  principles: { track: principlesTrack, basePath: '/principles' },
  ddia: { track: ddiaTrack, basePath: '/system-design/ddia' },
  sdi: { track: sdiTrack, basePath: '/system-design/sdi' },
  ddd: { track: dddTrack, basePath: '/system-design/ddd' },
}

interface TrackOverviewProps {
  trackSlug: string
}

export function TrackOverview({ trackSlug }: TrackOverviewProps) {
  const entry = trackMap[trackSlug]
  if (!entry) return <PageShell><p className="text-muted">Track not found.</p></PageShell>
  const { track, basePath } = entry
  const seoDescription = `${track.title}: ${track.tagline} Explore ${track.lessons.length} lessons with practical explanations and guided learning paths.`
  const seoKeywords = [track.title, 'software engineering lessons', ...track.lessons.slice(0, 4).map((lesson) => lesson.title)]
  const seoJsonLd = [
    createBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: track.title, path: basePath },
    ]),
    createCourseJsonLd({
      name: track.title,
      description: seoDescription,
      path: basePath,
      lessonTitles: track.lessons.map((lesson) => lesson.title),
    }),
  ]

  return (
    <PageShell>
      <Seo
        title={track.title}
        description={seoDescription}
        keywords={seoKeywords}
        path={basePath}
        jsonLd={seoJsonLd}
      />
      <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: track.title }]} />
      <header className="mb-10">
        <h1 className="text-3xl font-bold text-text mb-2">{track.title}</h1>
        <p className="text-muted leading-relaxed max-w-3xl">{track.tagline}</p>
        <p className="text-sm text-muted mt-4 max-w-3xl leading-relaxed">
          This track includes {track.lessons.length} lessons focused on interview preparation and practical engineering understanding.
          Browse the topics below to learn the core ideas, problem-solving patterns, and real-world trade-offs behind {track.title.toLowerCase()}.
        </p>
      </header>

      {track.clusters ? (
        track.clusters.map((cluster) => (
          <section key={cluster.label} className="mb-10" aria-label={cluster.label}>
            <div className="mb-4">
              <span className="text-xs font-mono text-accent uppercase tracking-widest">{cluster.label}</span>
              <p className="text-muted text-sm mt-1">{cluster.description}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {cluster.lessonSlugs.map((slug) => {
                const lesson = track.lessons.find((l) => l.slug === slug)
                if (!lesson) return null
                return (
                  <Link key={slug} to={`${basePath}/${slug}`} className="bg-bg-card border border-border rounded-lg p-4 hover:border-accent hover:bg-bg-card-hover transition-all">
                    {lesson.lessonNumber !== undefined && (
                      <span className="font-mono text-accent text-xs">Pattern {String(lesson.lessonNumber).padStart(2, '0')}</span>
                    )}
                    <h3 className="font-semibold text-text mt-1 mb-1">{lesson.title}</h3>
                    <p className="text-muted text-xs leading-relaxed">{lesson.tagline}</p>
                  </Link>
                )
              })}
            </div>
          </section>
        ))
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4" aria-label={`${track.title} lessons`}>
          {track.lessons.map((lesson) => (
            <Link key={lesson.slug} to={`${basePath}/${lesson.slug}`} className="bg-bg-card border border-border rounded-lg p-4 hover:border-accent hover:bg-bg-card-hover transition-all">
              {lesson.lessonNumber !== undefined && (
                <span className="font-mono text-accent text-xs">Lesson {String(lesson.lessonNumber).padStart(2, '0')}</span>
              )}
              <h3 className="font-semibold text-text mt-1 mb-1">{lesson.title}</h3>
              <p className="text-muted text-xs leading-relaxed">{lesson.tagline}</p>
            </Link>
          ))}
        </section>
      )}
    </PageShell>
  )
}
