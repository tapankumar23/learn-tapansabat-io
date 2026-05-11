import { Link } from 'react-router-dom'
import { PageShell } from '../components/layout/PageShell'
import { Seo } from '../components/seo/Seo'
import { dsaTrack } from '../data/dsa'
import { principlesTrack } from '../data/principles'
import { systemDesignSubTracks } from '../data/systemDesign'
import { createCollectionPageJsonLd, SITE_DESCRIPTION, SITE_NAME } from '../components/seo/seoUtils'

interface TrackCard {
  slug: string
  title: string
  tagline: string
  to: string
  accentColor: string
  label: string
}

const tracks: TrackCard[] = [
  {
    slug: dsaTrack.slug,
    title: dsaTrack.title,
    tagline: dsaTrack.tagline,
    to: '/dsa',
    accentColor: 'text-green',
    label: '21 lessons · Java',
  },
  {
    slug: principlesTrack.slug,
    title: principlesTrack.title,
    tagline: principlesTrack.tagline,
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
    label: `${systemDesignSubTracks.reduce((n, t) => n + t.lessons.length, 0)} lessons across 3 sub-tracks`,
  },
]

export function Home() {
  const homeDescription =
    'Learn data structures and algorithms, coding principles, and system design through interactive lessons, visual explanations, and practical software engineering content.'

  const homeJsonLd = createCollectionPageJsonLd({
    name: SITE_NAME,
    description: SITE_DESCRIPTION,
    path: '/',
    items: tracks.map((track) => ({
      name: track.title,
      path: track.to,
    })),
  })

  return (
    <PageShell>
      <Seo
        title={SITE_NAME}
        description={homeDescription}
        keywords={['interactive coding lessons', 'dsa patterns', 'system design fundamentals', 'clean code']}
        path="/"
        jsonLd={homeJsonLd}
      />

      <section className="text-center py-16 mb-12">
        <h1 className="text-5xl font-bold text-text mb-4">Learn software engineering fundamentals with interactive lessons</h1>
        <p className="text-muted text-lg max-w-3xl mx-auto leading-relaxed">
          Learn with Tapan Sabat is a personal learning platform focused on data structures and algorithms, coding principles, and
          system design. Each track is organized to help you build interview-ready pattern recognition and stronger engineering judgment.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12" aria-label="Learning tracks">
        {tracks.map((track) => (
          <Link
            key={track.slug}
            to={track.to}
            className="bg-bg-card border border-border rounded-xl p-6 hover:border-accent hover:bg-bg-card-hover transition-all group"
          >
            <h2 className={`text-xl font-bold mb-2 ${track.accentColor} group-hover:opacity-90`}>{track.title}</h2>
            <p className="text-muted text-sm leading-relaxed mb-4">{track.tagline}</p>
            <span className="text-xs font-mono text-muted">{track.label}</span>
          </Link>
        ))}
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <article className="bg-bg-card border border-border rounded-xl p-6">
          <h2 className="text-xl font-semibold text-text mb-3">What this learning site covers</h2>
          <p className="text-sm text-muted leading-relaxed">
            The curriculum spans common DSA interview patterns, maintainable software design practices, and modern distributed systems
            concepts. It is designed for developers who want clearer explanations than a short cheatsheet and faster navigation than a full textbook.
          </p>
        </article>
        <article className="bg-bg-card border border-border rounded-xl p-6">
          <h2 className="text-xl font-semibold text-text mb-3">How the lessons help</h2>
          <p className="text-sm text-muted leading-relaxed">
            Lessons combine concise theory, key concepts, code examples, and visualizers so you can understand both interview tactics and
            real-world system trade-offs. Internal links between tracks also make the site easier to explore for users and search engines.
          </p>
        </article>
      </section>
    </PageShell>
  )
}
