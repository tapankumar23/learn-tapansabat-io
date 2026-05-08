import { Link } from 'react-router-dom'
import { PageShell } from '../components/layout/PageShell'
import { Breadcrumb } from '../components/layout/Breadcrumb'
import { LessonHero } from '../components/lesson/LessonHero'
import { KeyConceptCard } from '../components/lesson/KeyConceptCard'
import { SectionBlock } from '../components/lesson/SectionBlock'
import type { Lesson } from '../data/types'

interface LessonPageProps {
  lesson: Lesson
  trackLabel: string
  trackPath: string
  lessonBasePath: string
}

export function LessonPage({ lesson, trackLabel, trackPath, lessonBasePath }: LessonPageProps) {
  return (
    <PageShell>
      <Breadcrumb items={[
        { label: 'Home', to: '/' },
        { label: trackLabel, to: trackPath },
        { label: lesson.title },
      ]} />

      <LessonHero lesson={lesson} />

      {lesson.keyConcepts.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
          {lesson.keyConcepts.map((concept) => (
            <KeyConceptCard key={concept.label} concept={concept} />
          ))}
        </div>
      )}

      {lesson.sections.map((section) => (
        <SectionBlock key={section.heading} section={section} />
      ))}

      <div className="flex justify-between pt-8 mt-8 border-t border-border">
        {lesson.prevLesson ? (
          <Link to={`${lessonBasePath}/${lesson.prevLesson}`} className="text-sm text-muted hover:text-text transition-colors">← Previous</Link>
        ) : <span />}
        {lesson.nextLesson && (
          <Link to={`${lessonBasePath}/${lesson.nextLesson}`} className="text-sm text-muted hover:text-text transition-colors">Next →</Link>
        )}
      </div>
    </PageShell>
  )
}
