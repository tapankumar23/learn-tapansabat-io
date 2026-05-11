import { createBrowserRouter } from 'react-router-dom'
import { Home } from './pages/Home'
import { TrackOverview } from './pages/TrackOverview'
import { DsaLessonRoute, PrinciplesLessonRoute, SystemDesignHub, SystemDesignLessonRoute } from './routeElements'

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
