import { Link } from 'react-router-dom'
import { PageShell } from '../components/layout/PageShell'
import { dsaTrack } from '../data/dsa'
import { principlesTrack } from '../data/principles'
import { systemDesignSubTracks } from '../data/systemDesign'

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
  return (
    <PageShell>
      <div className="text-center py-16 mb-12">
        <h1 className="text-5xl font-bold text-text mb-4">Learn</h1>
        <p className="text-muted text-lg max-w-lg mx-auto">A personal learning platform covering DSA, software engineering principles, and system design.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
      </div>
    </PageShell>
  )
}
