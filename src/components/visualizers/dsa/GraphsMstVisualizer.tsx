import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../useAnimationLoop'
import { VisualizerControls } from '../VisualizerControls'
import type { VisualizerProps } from '../visualizerRegistry'

// 5-node graph with Kruskal's MST
const GRAPH_NODES: [number, number][] = [
  [100, 155],
  [230, 70],
  [370, 70],
  [230, 240],
  [370, 240],
]

interface MstEdge {
  u: number
  v: number
  w: number
  id: string
}

const GRAPH_EDGES: MstEdge[] = [
  { u: 0, v: 1, w: 2, id: '01' },
  { u: 0, v: 3, w: 6, id: '03' },
  { u: 1, v: 2, w: 3, id: '12' },
  { u: 1, v: 3, w: 8, id: '13' },
  { u: 1, v: 4, w: 5, id: '14' },
  { u: 2, v: 4, w: 7, id: '24' },
  { u: 3, v: 4, w: 9, id: '34' },
]

interface MstStep {
  desc: string
  edge: string
  cost: number
  count: number
  dsu: string
  mstEdges: string[]
  rejEdges: string[]
  activeEdge: string | null
}

const STEPS: MstStep[] = [
  { desc: 'Sort edges by weight: [(0,1,2),(1,2,3),(1,4,5),(0,3,6),(2,4,7),(1,3,8),(3,4,9)]', edge: '—', cost: 0, count: 0, dsu: '{0},{1},{2},{3},{4}', mstEdges: [], rejEdges: [], activeEdge: null },
  { desc: 'Add edge (0,1,w=2) — connects {0} and {1} → MST cost: 2', edge: '(0,1, w=2)', cost: 2, count: 1, dsu: '{0,1},{2},{3},{4}', mstEdges: ['01'], rejEdges: [], activeEdge: '01' },
  { desc: 'Add edge (1,2,w=3) — connects {0,1} and {2} → MST cost: 5', edge: '(1,2, w=3)', cost: 5, count: 2, dsu: '{0,1,2},{3},{4}', mstEdges: ['01', '12'], rejEdges: [], activeEdge: '12' },
  { desc: 'Add edge (1,4,w=5) — connects {0,1,2} and {4} → MST cost: 10', edge: '(1,4, w=5)', cost: 10, count: 3, dsu: '{0,1,2,4},{3}', mstEdges: ['01', '12', '14'], rejEdges: [], activeEdge: '14' },
  { desc: 'Add edge (0,3,w=6) — connects {0,1,2,4} and {3} → MST cost: 16', edge: '(0,3, w=6)', cost: 16, count: 4, dsu: '{0,1,2,3,4}', mstEdges: ['01', '12', '14', '03'], rejEdges: [], activeEdge: '03' },
  { desc: 'Reject edge (2,4,w=7) — same component, would form cycle', edge: '(2,4, w=7) REJECTED', cost: 16, count: 4, dsu: '{0,1,2,3,4}', mstEdges: ['01', '12', '14', '03'], rejEdges: ['24'], activeEdge: '24' },
  { desc: 'Reject edge (1,3,w=8) — same component, would form cycle', edge: '(1,3, w=8) REJECTED', cost: 16, count: 4, dsu: '{0,1,2,3,4}', mstEdges: ['01', '12', '14', '03'], rejEdges: ['24', '13'], activeEdge: '13' },
  { desc: 'MST complete! V−1=4 edges added, total weight=16', edge: 'DONE', cost: 16, count: 4, dsu: '{0,1,2,3,4}', mstEdges: ['01', '12', '14', '03'], rejEdges: ['24', '13'], activeEdge: null },
]

export function GraphsMstVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const steps = STEPS
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(steps.length - 1)

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()
    const W = svgRef.current.parentElement?.offsetWidth ?? 500

    const cur = steps[step]
    const scaleX = (W - 20) / 500

    const scaledNodes = GRAPH_NODES.map(([x, y]) => [x * scaleX + 10, y] as [number, number])

    // edges
    GRAPH_EDGES.forEach(e => {
      const [x1, y1] = scaledNodes[e.u]
      const [x2, y2] = scaledNodes[e.v]
      const mx = (x1 + x2) / 2
      const my = (y1 + y2) / 2

      const inMst = cur.mstEdges.includes(e.id)
      const isRej = cur.rejEdges.includes(e.id)
      const isActive = cur.activeEdge === e.id

      const stroke = inMst ? '#fb923c' : isRej ? '#f87171' : isActive ? '#f59e0b' : '#30363d'
      const sw = inMst ? 3 : isActive ? 2.5 : 2
      const opacity = isRej && !isActive ? 0.7 : 1
      const dash = isRej ? '5,4' : 'none'

      svg.append('line')
        .attr('x1', x1).attr('y1', y1).attr('x2', x2).attr('y2', y2)
        .attr('stroke', stroke).attr('stroke-width', sw)
        .attr('opacity', opacity).attr('stroke-dasharray', dash)

      // weight label
      const labelColor = inMst ? '#fb923c' : isRej ? '#f87171' : isActive ? '#f59e0b' : '#8b949e'
      svg.append('rect').attr('x', mx - 9).attr('y', my - 13).attr('width', 18).attr('height', 14)
        .attr('rx', 3).attr('fill', '#0d1117').attr('opacity', 0.8)
      svg.append('text').attr('x', mx).attr('y', my - 2).attr('text-anchor', 'middle')
        .attr('fill', labelColor).attr('font-size', 11).attr('font-family', 'JetBrains Mono').attr('font-weight', '600')
        .text(e.w)
    })

    // nodes
    scaledNodes.forEach(([x, y], i) => {
      const inMst = cur.mstEdges.some(eid => {
        const edge = GRAPH_EDGES.find(e => e.id === eid)
        return edge && (edge.u === i || edge.v === i)
      })
      const fill = inMst ? 'rgba(251,146,60,0.2)' : '#161b22'
      const stroke = inMst ? '#fb923c' : '#30363d'

      svg.append('circle').attr('cx', x).attr('cy', y).attr('r', 20)
        .attr('fill', fill).attr('stroke', stroke).attr('stroke-width', 2)
      svg.append('text').attr('x', x).attr('y', y + 5).attr('text-anchor', 'middle')
        .attr('fill', inMst ? '#fb923c' : '#e6edf3').attr('font-size', 14).attr('font-family', 'JetBrains Mono').attr('font-weight', '700')
        .text(i)
    })

    // info bar
    const descColor = cur.edge.includes('REJECTED') ? '#f87171' : cur.edge === 'DONE' ? '#4ade80' : cur.edge !== '—' ? '#fb923c' : '#e6edf3'
    svg.append('text').attr('x', W / 2).attr('y', 285).attr('text-anchor', 'middle')
      .attr('fill', '#8b949e').attr('font-size', 11).attr('font-family', 'JetBrains Mono')
      .text(cur.desc.length > 65 ? cur.desc.substring(0, 65) + '…' : cur.desc)

    svg.append('text').attr('x', W / 2).attr('y', 302).attr('text-anchor', 'middle')
      .attr('fill', descColor).attr('font-size', 11).attr('font-family', 'JetBrains Mono').attr('font-weight', '600')
      .text(`Edge: ${cur.edge}   Cost: ${cur.cost}   Added: ${cur.count}/4`)
  }, [step])

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <div className="flex flex-wrap gap-3 mb-2 text-xs font-mono text-muted">
        <span><span className="inline-block w-3 h-0.5 mr-1 align-middle" style={{ background: '#fb923c', height: '3px', display: 'inline-block' }} />MST edge</span>
        <span><span className="inline-block w-3 mr-1 align-middle" style={{ background: '#f87171', height: '2px', borderTop: '2px dashed #f87171', display: 'inline-block' }} />Rejected</span>
        <span><span className="inline-block w-3 mr-1 align-middle" style={{ background: '#f59e0b', height: '2px', display: 'inline-block' }} />Current</span>
        <span className="ml-2">Kruskal's MST Algorithm</span>
      </div>
      <svg ref={svgRef} className="w-full" height={315} />
      <VisualizerControls step={step} maxSteps={steps.length - 1} isPlaying={isPlaying} onStepForward={stepForward} onStepBack={stepBack} onReset={reset} onTogglePlay={togglePlay} onSpeedChange={setSpeed} />
    </div>
  )
}
