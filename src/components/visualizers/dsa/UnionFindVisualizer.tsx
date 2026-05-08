import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../useAnimationLoop'
import { VisualizerControls } from '../VisualizerControls'
import type { VisualizerProps } from '../visualizerRegistry'

// DSU: 10 nodes (0-9), 7 union ops + 1 find
interface DsuStep {
  op: string
  parent: number[]
  rank: number[]
  comp: number
  path: string
  highlight: number[]
  pathCompress: number[]
}

const STEPS: DsuStep[] = [
  { op: 'Initial: 10 separate nodes, parent[i]=i, rank[i]=0', parent: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], rank: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], comp: 10, path: '—', highlight: [], pathCompress: [] },
  { op: 'union(0,1): rank equal → attach 1 under 0. rank[0]++', parent: [0, 0, 2, 3, 4, 5, 6, 7, 8, 9], rank: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0], comp: 9, path: '—', highlight: [0, 1], pathCompress: [] },
  { op: 'union(2,3): rank equal → attach 3 under 2. rank[2]++', parent: [0, 0, 2, 2, 4, 5, 6, 7, 8, 9], rank: [1, 0, 1, 0, 0, 0, 0, 0, 0, 0], comp: 8, path: '—', highlight: [2, 3], pathCompress: [] },
  { op: 'union(4,5): rank equal → attach 5 under 4. rank[4]++', parent: [0, 0, 2, 2, 4, 4, 6, 7, 8, 9], rank: [1, 0, 1, 0, 1, 0, 0, 0, 0, 0], comp: 7, path: '—', highlight: [4, 5], pathCompress: [] },
  { op: 'union(0,2): rank equal (both 1) → attach 2 under 0. rank[0]++. {0,1,2,3} connected', parent: [0, 0, 0, 2, 4, 4, 6, 7, 8, 9], rank: [2, 0, 1, 0, 1, 0, 0, 0, 0, 0], comp: 6, path: '—', highlight: [0, 1, 2, 3], pathCompress: [] },
  { op: 'union(6,7): rank equal → attach 7 under 6. rank[6]++', parent: [0, 0, 0, 2, 4, 4, 6, 6, 8, 9], rank: [2, 0, 1, 0, 1, 0, 1, 0, 0, 0], comp: 5, path: '—', highlight: [6, 7], pathCompress: [] },
  { op: 'union(0,6): rank[0]=2 > rank[6]=1 → attach 6 under 0. {0,1,2,3,6,7} connected', parent: [0, 0, 0, 2, 4, 4, 0, 6, 8, 9], rank: [2, 0, 1, 0, 1, 0, 1, 0, 0, 0], comp: 4, path: '—', highlight: [0, 1, 2, 3, 6, 7], pathCompress: [] },
  { op: 'find(5): traverse 5→4 (root). Returns 4. Components: {0,1,2,3,6,7}, {4,5}, {8}, {9}', parent: [0, 0, 0, 2, 4, 4, 0, 6, 8, 9], rank: [2, 0, 1, 0, 1, 0, 1, 0, 0, 0], comp: 4, path: '5 → 4 (root)', highlight: [4, 5], pathCompress: [5] },
]

// Node grid: 2 rows × 5 cols
function getNodePos(i: number, W: number, H: number): [number, number] {
  const row = Math.floor(i / 5)
  const col = i % 5
  const xStart = W * 0.1
  const xEnd = W * 0.9
  const xStep = (xEnd - xStart) / 4
  const y = row === 0 ? H * 0.3 : H * 0.72
  return [xStart + col * xStep, y]
}

const NODE_R = 18

export function UnionFindVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const steps = STEPS
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(steps.length - 1)

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()
    const W = svgRef.current.parentElement?.offsetWidth ?? 560
    const H = 280

    const st = steps[step]
    const parent = st.parent
    const N = 10

    // Arrow markers
    const defs = svg.append('defs')
    defs.append('marker').attr('id', 'uf-arrow').attr('markerWidth', 8).attr('markerHeight', 8)
      .attr('refX', 7).attr('refY', 3).attr('orient', 'auto')
      .append('path').attr('d', 'M0,0 L0,6 L8,3 z').attr('fill', 'rgba(52,211,153,0.8)')
    defs.append('marker').attr('id', 'uf-arrow-red').attr('markerWidth', 8).attr('markerHeight', 8)
      .attr('refX', 7).attr('refY', 3).attr('orient', 'auto')
      .append('path').attr('d', 'M0,0 L0,6 L8,3 z').attr('fill', '#f87171')

    // Draw parent edges
    for (let i = 0; i < N; i++) {
      if (parent[i] !== i) {
        const [x1, y1] = getNodePos(i, W, H)
        const [x2, y2] = getNodePos(parent[i], W, H)
        const isCompress = st.pathCompress.includes(i)
        const isHL = st.highlight.includes(i) && st.highlight.includes(parent[i])

        const dist = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2)
        const ux = (x2 - x1) / dist
        const uy = (y2 - y1) / dist
        const ex1 = x1 + ux * NODE_R
        const ey1 = y1 + uy * NODE_R
        const ex2 = x2 - ux * NODE_R
        const ey2 = y2 - uy * NODE_R
        const mx = (ex1 + ex2) / 2
        const my = (ey1 + ey2) / 2
        const curveDx = -(ey2 - ey1) * 0.3
        const curveDy = (ex2 - ex1) * 0.3

        svg.append('path')
          .attr('d', `M${ex1},${ey1} Q${mx + curveDx},${my + curveDy} ${ex2},${ey2}`)
          .attr('fill', 'none')
          .attr('stroke', isCompress ? '#f87171' : isHL ? 'rgba(52,211,153,0.8)' : 'rgba(52,211,153,0.35)')
          .attr('stroke-width', isCompress ? 2.5 : isHL ? 2 : 1.5)
          .attr('marker-end', isCompress ? 'url(#uf-arrow-red)' : 'url(#uf-arrow)')
          .attr('stroke-dasharray', isCompress ? '4,3' : 'none')
      }
    }

    // Draw nodes
    for (let i = 0; i < N; i++) {
      const [x, y] = getNodePos(i, W, H)
      const isHL = st.highlight.includes(i)
      const isRoot = parent[i] === i
      const isCompress = st.pathCompress.includes(i)

      const fill = isCompress ? 'rgba(248,113,113,0.2)' : isHL ? 'rgba(52,211,153,0.2)' : '#161b22'
      const stroke = isCompress ? '#f87171' : isHL ? '#34d399' : '#30363d'
      const sw = isRoot && isHL ? 3 : isHL ? 2 : 1.5

      svg.append('circle').attr('cx', x).attr('cy', y).attr('r', NODE_R)
        .attr('fill', fill).attr('stroke', stroke).attr('stroke-width', sw)

      svg.append('text').attr('x', x).attr('y', y + 5).attr('text-anchor', 'middle')
        .attr('fill', isCompress ? '#f87171' : isHL ? '#34d399' : '#e6edf3')
        .attr('font-size', 13).attr('font-weight', isRoot ? '700' : '400')
        .attr('font-family', 'JetBrains Mono').text(i)

      if (isRoot) {
        svg.append('text').attr('x', x).attr('y', y - NODE_R - 4).attr('text-anchor', 'middle')
          .attr('fill', 'rgba(52,211,153,0.7)').attr('font-size', 8).attr('font-family', 'JetBrains Mono').text('root')
      }
    }

    // operation info
    svg.append('text').attr('x', W / 2).attr('y', H + 22).attr('text-anchor', 'middle')
      .attr('fill', '#8b949e').attr('font-size', 11).attr('font-family', 'JetBrains Mono')
      .text(st.op.length > 68 ? st.op.substring(0, 68) + '…' : st.op)

    // parent array display
    const parentStr = `parent: [${st.parent.join(',')}]`
    svg.append('text').attr('x', W / 2).attr('y', H + 40).attr('text-anchor', 'middle')
      .attr('fill', '#4ade80').attr('font-size', 10).attr('font-family', 'JetBrains Mono')
      .text(`${st.comp} component${st.comp !== 1 ? 's' : ''}  |  ${parentStr}`)
  }, [step])

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <div className="flex flex-wrap gap-3 mb-2 text-xs font-mono text-muted">
        <span><span className="inline-block w-3 h-3 rounded-full mr-1 align-middle border border-muted bg-bg-card" />Separate</span>
        <span><span className="inline-block w-3 h-3 rounded-full mr-1 align-middle" style={{ background: 'rgba(52,211,153,0.3)', border: '2px solid #34d399' }} />Same component</span>
        <span><span className="inline-block w-3 h-3 rounded-full mr-1 align-middle" style={{ background: 'rgba(248,113,113,0.3)', border: '2px solid #f87171' }} />Path compress</span>
        <span className="ml-2">Union-Find (DSU) — arrows = parent pointers</span>
      </div>
      <svg ref={svgRef} className="w-full" height={325} />
      <VisualizerControls step={step} maxSteps={steps.length - 1} isPlaying={isPlaying} onStepForward={stepForward} onStepBack={stepBack} onReset={reset} onTogglePlay={togglePlay} onSpeedChange={setSpeed} />
    </div>
  )
}
