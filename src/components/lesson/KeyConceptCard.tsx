import type { KeyConcept } from '../../data/types'

export function KeyConceptCard({ concept }: { concept: KeyConcept }) {
  return (
    <div className="bg-bg-card border border-border rounded-lg p-4">
      <h3 className="font-semibold text-accent text-sm mb-1">{concept.label}</h3>
      <p className="text-muted text-sm leading-relaxed">{concept.description}</p>
    </div>
  )
}
