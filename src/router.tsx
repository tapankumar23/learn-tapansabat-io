import { createBrowserRouter, useParams, Link } from 'react-router-dom'
import { Home } from './pages/Home'
import { TrackOverview } from './pages/TrackOverview'
import { LessonPage } from './pages/LessonPage'
import { PageShell } from './components/layout/PageShell'
import { dsaLessonBySlug } from './data/dsa'
import { principlesLessonBySlug } from './data/principles'
import { systemDesignLessonBySlug, systemDesignSubTracks } from './data/systemDesign'

function DsaLessonRoute() {
  const { lessonSlug = '' } = useParams()
  const lesson = dsaLessonBySlug[lessonSlug]
  if (!lesson) return <div className="p-8 text-muted">Lesson not found.</div>
  return <LessonPage lesson={lesson} trackLabel="Problem Solving" trackPath="/dsa" lessonBasePath="/dsa" />
}

function PrinciplesLessonRoute() {
  const { lessonSlug = '' } = useParams()
  const lesson = principlesLessonBySlug[lessonSlug]
  if (!lesson) return <div className="p-8 text-muted">Lesson not found.</div>
  return <LessonPage lesson={lesson} trackLabel="Coding Principles" trackPath="/principles" lessonBasePath="/principles" />
}

function SystemDesignLessonRoute({ subTrack }: { subTrack: string }) {
  const { lessonSlug = '' } = useParams()
  const lesson = systemDesignLessonBySlug[lessonSlug]
  if (!lesson) return <div className="p-8 text-muted">Lesson not found.</div>
  return <LessonPage lesson={lesson} trackLabel="System Design" trackPath="/system-design" lessonBasePath={`/system-design/${subTrack}`} />
}

function SystemDesignHub() {
  return (
    <PageShell>
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-text mb-2">System Design</h1>
        <p className="text-muted">Three focused sub-tracks covering distributed systems, architecture, and domain modeling.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {systemDesignSubTracks.map((track) => (
          <Link key={track.slug} to={`/system-design/${track.slug}`} className="bg-bg-card border border-border rounded-xl p-6 hover:border-accent hover:bg-bg-card-hover transition-all">
            <h2 className="text-lg font-bold text-text mb-2">{track.title}</h2>
            <p className="text-muted text-sm leading-relaxed mb-3">{track.tagline}</p>
            <span className="font-mono text-xs text-muted">{track.lessons.length} lessons</span>
          </Link>
        ))}
      </div>
    </PageShell>
  )
}

export const router = createBrowserRouter([
  { path: '/', element: <Home /> },
  { path: '/dsa', element: <TrackOverview trackSlug="dsa" /> },
  { path: '/dsa/:lessonSlug', element: <DsaLessonRoute /> },
  { path: '/principles', element: <TrackOverview trackSlug="principles" /> },
  { path: '/principles/:lessonSlug', element: <PrinciplesLessonRoute /> },
  { path: '/system-design', element: <SystemDesignHub /> },
  { path: '/system-design/ddia', element: <TrackOverview trackSlug="ddia" /> },
  { path: '/system-design/ddia/:lessonSlug', element: <SystemDesignLessonRoute subTrack="ddia" /> },
  { path: '/system-design/sdi', element: <TrackOverview trackSlug="sdi" /> },
  { path: '/system-design/sdi/:lessonSlug', element: <SystemDesignLessonRoute subTrack="sdi" /> },
  { path: '/system-design/ddd', element: <TrackOverview trackSlug="ddd" /> },
  { path: '/system-design/ddd/:lessonSlug', element: <SystemDesignLessonRoute subTrack="ddd" /> },
])
