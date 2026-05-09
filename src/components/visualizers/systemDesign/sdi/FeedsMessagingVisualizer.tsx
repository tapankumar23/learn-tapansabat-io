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
const RED = '#f87171'

type FanoutMode = 'write' | 'read'

interface FanoutStep {
  mode: FanoutMode
  label: string
  activeEdges: number[]
  description: string
}

const STEPS: FanoutStep[] = [
  { mode: 'write', label: 'Fan-out on Write', activeEdges: [], description: 'When a user posts, immediately push to all followers\' inboxes' },
  { mode: 'write', label: 'Write: User posts', activeEdges: [0], description: 'Alice posts → fanout service wakes up' },
  { mode: 'write', label: 'Write: Push to Follower 1', activeEdges: [0, 1], description: 'Message pushed into Bob\'s feed cache/inbox' },
  { mode: 'write', label: 'Write: Push to all Followers', activeEdges: [0, 1, 2, 3], description: 'All 3 followers get pre-populated feeds — fast reads, expensive writes' },
  { mode: 'read', label: 'Fan-out on Read', activeEdges: [], description: 'On read: fetch posts from all followees and merge at query time' },
  { mode: 'read', label: 'Read: User opens feed', activeEdges: [4], description: 'Bob requests his feed → fetch service queries all followees' },
  { mode: 'read', label: 'Read: Query followees', activeEdges: [4, 5, 6], description: 'Fetch Alice, Carol, Dave\'s recent posts in parallel' },
  { mode: 'read', label: 'Read: Merge & Return', activeEdges: [4, 5, 6, 7], description: 'Merge-sort results by time → slow reads, cheap writes for celebrities' },
]

function drawFanout(
  svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
  W: number,
  step: FanoutStep,
) {
  svg.selectAll('*').remove()
  const H = 200

  if (step.mode === 'write') {
    // Fan-out on write: publisher → fanout service → multiple inboxes
    const nodes = [
      { id: 'alice', label: 'Alice', x: 0.12, y: 0.45, color: ACCENT },
      { id: 'fanout', label: 'Fanout\nService', x: 0.42, y: 0.45, color: WARN },
      { id: 'bob', label: 'Bob\n(inbox)', x: 0.72, y: 0.2, color: SUCCESS },
      { id: 'carol', label: 'Carol\n(inbox)', x: 0.72, y: 0.5, color: SUCCESS },
      { id: 'dave', label: 'Dave\n(inbox)', x: 0.72, y: 0.8, color: SUCCESS },
    ]

    const edges = [
      { from: 'alice', to: 'fanout', idx: 0 },
      { from: 'fanout', to: 'bob', idx: 1 },
      { from: 'fanout', to: 'carol', idx: 2 },
      { from: 'fanout', to: 'dave', idx: 3 },
    ]

    const pos = (id: string) => nodes.find((n) => n.id === id)!

    edges.forEach((e) => {
      const from = pos(e.from)
      const to = pos(e.to)
      const active = step.activeEdges.includes(e.idx)
      svg.append('line')
        .attr('x1', from.x * W).attr('y1', from.y * H)
        .attr('x2', to.x * W).attr('y2', to.y * H)
        .attr('stroke', active ? WARN : BORDER).attr('stroke-width', active ? 2 : 1)
        .attr('marker-end', active ? 'url(#arrow-warn)' : 'url(#arrow-muted)')
    })

    // Arrow defs
    const defs = svg.append('defs')
    const makeMarker = (id: string, color: string) => {
      const m = defs.append('marker').attr('id', id).attr('markerWidth', 8).attr('markerHeight', 8)
        .attr('refX', 6).attr('refY', 3).attr('orient', 'auto')
      m.append('path').attr('d', 'M0,0 L0,6 L8,3 z').attr('fill', color)
    }
    makeMarker('arrow-warn', WARN)
    makeMarker('arrow-muted', BORDER)

    nodes.forEach((n) => {
      const lines = n.label.split('\n')
      svg.append('rect').attr('x', n.x * W - 36).attr('y', n.y * H - 18)
        .attr('width', 72).attr('height', 36).attr('rx', 6)
        .attr('fill', CARD).attr('stroke', n.color).attr('stroke-width', 1.5)
      lines.forEach((line, i) => {
        svg.append('text').attr('x', n.x * W).attr('y', n.y * H + (i - (lines.length - 1) / 2) * 13 + 4)
          .attr('text-anchor', 'middle').attr('fill', n.color).attr('font-size', 10).attr('font-weight', '600').text(line)
      })
    })

    svg.append('text').attr('x', W / 2).attr('y', H - 4).attr('text-anchor', 'middle')
      .attr('fill', MUTED).attr('font-size', 9).text('Write-heavy • Fast reads • Poor for celebrities')

  } else {
    // Fan-out on read
    const nodes = [
      { id: 'bob', label: 'Bob\n(reader)', x: 0.12, y: 0.45, color: ACCENT },
      { id: 'fetch', label: 'Fetch\nService', x: 0.42, y: 0.45, color: SUCCESS },
      { id: 'alice', label: 'Alice\n(posts)', x: 0.78, y: 0.2, color: MUTED },
      { id: 'carol', label: 'Carol\n(posts)', x: 0.78, y: 0.5, color: MUTED },
      { id: 'dave', label: 'Dave\n(posts)', x: 0.78, y: 0.8, color: MUTED },
    ]

    const edges = [
      { from: 'bob', to: 'fetch', idx: 4 },
      { from: 'fetch', to: 'alice', idx: 5 },
      { from: 'fetch', to: 'carol', idx: 6 },
      { from: 'fetch', to: 'dave', idx: 7 },
    ]

    const defs = svg.append('defs')
    const makeMarker = (id: string, color: string) => {
      const m = defs.append('marker').attr('id', id).attr('markerWidth', 8).attr('markerHeight', 8)
        .attr('refX', 6).attr('refY', 3).attr('orient', 'auto')
      m.append('path').attr('d', 'M0,0 L0,6 L8,3 z').attr('fill', color)
    }
    makeMarker('arrow-success', SUCCESS)
    makeMarker('arrow-muted2', BORDER)

    const pos = (id: string) => nodes.find((n) => n.id === id)!

    edges.forEach((e) => {
      const from = pos(e.from)
      const to = pos(e.to)
      const active = step.activeEdges.includes(e.idx)
      svg.append('line')
        .attr('x1', from.x * W).attr('y1', from.y * H)
        .attr('x2', to.x * W).attr('y2', to.y * H)
        .attr('stroke', active ? SUCCESS : BORDER).attr('stroke-width', active ? 2 : 1)
        .attr('marker-end', active ? 'url(#arrow-success)' : 'url(#arrow-muted2)')
    })

    nodes.forEach((n) => {
      const lines = n.label.split('\n')
      svg.append('rect').attr('x', n.x * W - 36).attr('y', n.y * H - 18)
        .attr('width', 72).attr('height', 36).attr('rx', 6)
        .attr('fill', CARD).attr('stroke', n.color).attr('stroke-width', 1.5)
      lines.forEach((line, i) => {
        svg.append('text').attr('x', n.x * W).attr('y', n.y * H + (i - (lines.length - 1) / 2) * 13 + 4)
          .attr('text-anchor', 'middle').attr('fill', n.color).attr('font-size', 10).attr('font-weight', '600').text(line)
      })
    })

    svg.append('text').attr('x', W / 2).attr('y', H - 4).attr('text-anchor', 'middle')
      .attr('fill', MUTED).attr('font-size', 9).text('Read-heavy • Slow reads • Efficient writes • Great for celebrities')
  }
}

export function FeedsMessagingVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(STEPS.length - 1)

  useEffect(() => {
    if (!svgRef.current) return
    const W = svgRef.current.parentElement?.offsetWidth ?? 600
    const svg = d3.select(svgRef.current).attr('height', 200)
    drawFanout(svg, W, STEPS[step])
  }, [step])

  const cur = STEPS[step]

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <div className="mb-2 text-xs font-mono">
        <span style={{ color: cur.mode === 'write' ? WARN : SUCCESS }}>{cur.label}</span>
        <span style={{ color: MUTED }} className="ml-3">{cur.description}</span>
      </div>
      <svg ref={svgRef} className="w-full" height={200} />
      <VisualizerControls step={step} maxSteps={STEPS.length - 1} isPlaying={isPlaying} onStepForward={stepForward} onStepBack={stepBack} onReset={reset} onTogglePlay={togglePlay} onSpeedChange={setSpeed} />
    </div>
  )
}
