import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../../useAnimationLoop'
import { VisualizerControls } from '../../VisualizerControls'
import type { VisualizerProps } from '../../visualizerRegistry'

const CARD = '#161b22'
const BORDER = '#30363d'
const TEXT = '#e6edf3'
const MUTED = '#8b949e'
const ACCENT = '#58a6ff'
const SUCCESS = '#3fb950'
const WARN = '#f59e0b'

const DOCS = [
  { id: 0, text: 'cat sat on mat' },
  { id: 1, text: 'dog sat on log' },
  { id: 2, text: 'cat and dog play' },
]

const INDEX_STEPS = [
  { docIdx: -1, term: '', postings: {} as Record<string, number[]>, label: 'Initial: 3 documents', description: 'We will build an inverted index from these documents' },
  { docIdx: 0, term: 'cat', postings: { cat: [0] } as Record<string, number[]>, label: 'Tokenize Doc 0', description: 'Parse "cat sat on mat" → index each token → word: cat → doc 0' },
  { docIdx: 0, term: 'sat', postings: { cat: [0], sat: [0] } as Record<string, number[]>, label: 'Index: sat', description: 'sat → doc 0' },
  { docIdx: 1, term: 'dog', postings: { cat: [0], sat: [0, 1], dog: [1] } as Record<string, number[]>, label: 'Tokenize Doc 1', description: 'Parse Doc 1 → dog → [1], sat → [0,1]' },
  { docIdx: 2, term: 'cat', postings: { cat: [0, 2], sat: [0, 1], dog: [1, 2], and: [2], play: [2] } as Record<string, number[]>, label: 'Tokenize Doc 2', description: 'Parse Doc 2 → cat → [0,2], dog → [1,2], and → [2], play → [2]' },
  { docIdx: -1, term: 'cat', postings: { cat: [0, 2], sat: [0, 1], dog: [1, 2], and: [2], play: [2] } as Record<string, number[]>, label: 'Query: "cat"', description: 'Lookup "cat" in index → instantly returns doc IDs [0, 2]' },
]

function drawInvertedIndex(
  svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
  W: number,
  stepData: typeof INDEX_STEPS[number],
) {
  svg.selectAll('*').remove()
  const H = 210

  // Documents column
  const docW = Math.min(160, W * 0.28)
  DOCS.forEach((doc, i) => {
    const dx = 10
    const dy = 10 + i * 55
    const isActive = doc.id === stepData.docIdx
    svg.append('rect').attr('x', dx).attr('y', dy).attr('width', docW).attr('height', 44)
      .attr('rx', 6).attr('fill', CARD).attr('stroke', isActive ? ACCENT : BORDER).attr('stroke-width', isActive ? 2 : 1)
    svg.append('text').attr('x', dx + 8).attr('y', dy + 14).attr('fill', isActive ? ACCENT : MUTED).attr('font-size', 9).attr('font-weight', '600').text(`Doc ${doc.id}`)
    svg.append('text').attr('x', dx + 8).attr('y', dy + 30).attr('fill', TEXT).attr('font-size', 9).text(doc.text)
  })

  // Arrow
  svg.append('text').attr('x', docW + 20).attr('y', H / 2).attr('fill', MUTED).attr('font-size', 18).text('→')

  // Inverted index
  const ix = docW + 50
  const maxW = W - ix - 10
  const terms = Object.entries(stepData.postings)
  svg.append('text').attr('x', ix).attr('y', 14).attr('fill', ACCENT).attr('font-size', 11).attr('font-weight', '600').text('Inverted Index')

  terms.forEach(([term, docs], i) => {
    const ty = 28 + i * 28
    const isQuery = term === stepData.term && stepData.docIdx === -1 && stepData.label.includes('Query')
    svg.append('rect').attr('x', ix).attr('y', ty).attr('width', 50).attr('height', 20)
      .attr('rx', 3).attr('fill', isQuery ? 'rgba(88,166,255,0.2)' : CARD).attr('stroke', isQuery ? ACCENT : BORDER)
    svg.append('text').attr('x', ix + 4).attr('y', ty + 13).attr('fill', isQuery ? ACCENT : SUCCESS).attr('font-size', 10).attr('font-weight', '600').text(term)

    // Posting list
    const plx = ix + 58
    svg.append('text').attr('x', plx - 2).attr('y', ty + 13).attr('fill', BORDER).attr('font-size', 10).text('→')
    docs.forEach((docId, j) => {
      const bx = plx + 12 + j * 28
      svg.append('rect').attr('x', bx).attr('y', ty).attr('width', 22).attr('height', 20).attr('rx', 3)
        .attr('fill', isQuery ? 'rgba(88,166,255,0.25)' : 'rgba(63,185,80,0.12)').attr('stroke', isQuery ? ACCENT : SUCCESS).attr('stroke-width', 1)
      svg.append('text').attr('x', bx + 11).attr('y', ty + 14).attr('text-anchor', 'middle')
        .attr('fill', isQuery ? ACCENT : TEXT).attr('font-size', 10).text(docId)
    })
  })
}

export function StorageSearchVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(INDEX_STEPS.length - 1)

  useEffect(() => {
    if (!svgRef.current) return
    const W = svgRef.current.parentElement?.offsetWidth ?? 600
    const svg = d3.select(svgRef.current).attr('height', 210)
    drawInvertedIndex(svg, W, INDEX_STEPS[step])
  }, [step])

  const cur = INDEX_STEPS[step]

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <div className="mb-2 text-xs font-mono">
        <span style={{ color: ACCENT }}>{cur.label}</span>
        <span style={{ color: MUTED }} className="ml-3">{cur.description}</span>
      </div>
      <svg ref={svgRef} className="w-full" height={210} />
      <VisualizerControls step={step} maxSteps={INDEX_STEPS.length - 1} isPlaying={isPlaying} onStepForward={stepForward} onStepBack={stepBack} onReset={reset} onTogglePlay={togglePlay} onSpeedChange={setSpeed} />
    </div>
  )
}
