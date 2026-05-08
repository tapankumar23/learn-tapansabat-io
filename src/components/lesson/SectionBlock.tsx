import { Suspense } from 'react'
import ReactMarkdown from 'react-markdown'
import type { Section } from '../../data/types'
import { CodeBlock } from './CodeBlock'
import { getVisualizer } from '../visualizers/visualizerRegistry'

export function SectionBlock({ section }: { section: Section }) {
  // getVisualizer returns a React.lazy() component — do NOT wrap in lazy() again
  const VisualizerComponent = section.visualizer ? getVisualizer(section.visualizer) : null

  return (
    <div className="mb-10">
      <h2 className="text-lg font-semibold text-accent mb-3">{section.heading}</h2>
      <div className="text-muted text-sm leading-relaxed mb-2">
        <ReactMarkdown>{section.body}</ReactMarkdown>
      </div>
      {section.code && <CodeBlock code={section.code} />}
      {VisualizerComponent && (
        <Suspense fallback={<div className="h-40 bg-bg-card border border-border rounded-lg animate-pulse mt-4" />}>
          <VisualizerComponent />
        </Suspense>
      )}
    </div>
  )
}
