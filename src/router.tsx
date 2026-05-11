import { createBrowserRouter } from 'react-router-dom'
import { Home } from './pages/Home'
import {
  DddTrackRoute,
  DdiaTrackRoute,
  DsaLessonRoute,
  DsaTrackRoute,
  PrinciplesLessonRoute,
  PrinciplesTrackRoute,
  SdiTrackRoute,
  SystemDesignHub,
  SystemDesignLessonRoute,
} from './routeElements'

export const router = createBrowserRouter([
  { path: '/', element: <Home /> },
  { path: '/dsa', element: <DsaTrackRoute /> },
  { path: '/dsa/:lessonSlug', element: <DsaLessonRoute /> },
  { path: '/principles', element: <PrinciplesTrackRoute /> },
  { path: '/principles/:lessonSlug', element: <PrinciplesLessonRoute /> },
  { path: '/system-design', element: <SystemDesignHub /> },
  { path: '/system-design/ddia', element: <DdiaTrackRoute /> },
  { path: '/system-design/ddia/:lessonSlug', element: <SystemDesignLessonRoute subTrack="ddia" /> },
  { path: '/system-design/sdi', element: <SdiTrackRoute /> },
  { path: '/system-design/sdi/:lessonSlug', element: <SystemDesignLessonRoute subTrack="sdi" /> },
  { path: '/system-design/ddd', element: <DddTrackRoute /> },
  { path: '/system-design/ddd/:lessonSlug', element: <SystemDesignLessonRoute subTrack="ddd" /> },
])
