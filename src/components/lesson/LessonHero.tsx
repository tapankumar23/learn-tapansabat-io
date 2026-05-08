import type { Lesson } from '../../data/types'

export function LessonHero({ lesson }: { lesson: Lesson }) {
  return (
    <div className="text-center py-12 mb-10">
      {lesson.lessonNumber !== undefined && (
        <div className="font-mono text-accent text-sm tracking-widest mb-2">
          LESSON {String(lesson.lessonNumber).padStart(2, '0')}
        </div>
      )}
      <h1 className="text-4xl font-bold text-text mb-3">{lesson.title}</h1>
      <p className="text-muted text-base max-w-xl mx-auto">{lesson.tagline}</p>
    </div>
  )
}
