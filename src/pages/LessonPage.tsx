import { Link } from 'react-router-dom'
import { PageShell } from '../components/layout/PageShell'
import { Breadcrumb } from '../components/layout/Breadcrumb'
import { LessonHero } from '../components/lesson/LessonHero'
import { KeyConceptCard } from '../components/lesson/KeyConceptCard'
import { SectionBlock } from '../components/lesson/SectionBlock'
import { Seo } from '../components/seo/Seo'
import type { Lesson } from '../data/types'
import { createArticleJsonLd, createBreadcrumbJsonLd } from '../components/seo/seoUtils'

interface LessonPageProps {
  lesson: Lesson
  trackLabel: string
  trackPath: string
  lessonBasePath: string
}

export function LessonPage({ lesson, trackLabel, trackPath, lessonBasePath }: LessonPageProps) {
  const lessonPath = `${lessonBasePath}/${lesson.slug}`
  const lessonDescription = `${lesson.title}: ${lesson.tagline} Explore core concepts, examples, and visual explanations for ${trackLabel.toLowerCase()}.`
  const lessonKeywords = [
    lesson.title,
    trackLabel,
    ...lesson.keyConcepts.slice(0, 4).map((concept) => concept.label),
  ]
  const lessonJsonLd = [
    createBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: trackLabel, path: trackPath },
      { name: lesson.title, path: lessonPath },
    ]),
    createArticleJsonLd({
      headline: lesson.title,
      description: lessonDescription,
      path: lessonPath,
      keywords: lessonKeywords,
    }),
  ]

  return (
    <PageShell>
      <Seo
        title={lesson.title}
        description={lessonDescription}
        keywords={lessonKeywords}
        type="article"
        path={lessonPath}
        jsonLd={lessonJsonLd}
      />

      <article>
        <Breadcrumb items={[
          { label: 'Home', to: '/' },
          { label: trackLabel, to: trackPath },
          { label: lesson.title },
        ]} />

        <LessonHero lesson={lesson} />

        <p className="text-sm text-muted leading-relaxed max-w-3xl mb-8">
          This lesson is part of the {trackLabel} track and is designed to make {lesson.title.toLowerCase()} easier to understand through
          concise explanations, key concepts, and interactive examples.
        </p>

        {lesson.keyConcepts.length > 0 && (
          <section aria-label="Key concepts" className="mb-10">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {lesson.keyConcepts.map((concept) => (
                <KeyConceptCard key={concept.label} concept={concept} />
              ))}
            </div>
          </section>
        )}

        {lesson.sections.map((section, i) => (
          <SectionBlock key={i} section={section} />
        ))}

        <nav className="flex justify-between pt-8 mt-8 border-t border-border" aria-label="Lesson navigation">
          {lesson.prevLesson ? (
            <Link to={`${lessonBasePath}/${lesson.prevLesson}`} className="text-sm text-muted hover:text-text transition-colors">← Previous</Link>
          ) : <span />}
          {lesson.nextLesson && (
            <Link to={`${lessonBasePath}/${lesson.nextLesson}`} className="text-sm text-muted hover:text-text transition-colors">Next →</Link>
          )}
        </nav>
      </article>
    </PageShell>
  )
}
