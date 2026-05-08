import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../useAnimationLoop'
import { VisualizerControls } from '../VisualizerControls'
import type { VisualizerProps } from '../visualizerRegistry'

// 6-node weighted graph
const N_NODES = 6
const EDGES: [number, number, number][] = [
  [0, 1, 4], [0, 2, 2], [2, 1, 1], [1, 3, 5], [2, 3, 8],
  [2, 4, 10], [3, 5, 2], [4, 5, 3],
]

const NODE_POS: [number, number][] = [
  [70, 185], [250, 90], [250, 285], [430, 90], [430, 285], [580, 185],
]

function buildAdj(): [number, number][][] {
  const adj: [number, number][][] = Array.from({ length: N_NODES }, () => [])
  EDGES.forEach(([u, v, w]) => { adj[u].push([v, w]); adj[v].push([u, w]) })
  return adj
}

interface DijkStep {
  type: string
  dist: number[]
  pq: [number, number][]   // [dist, node]
  node: number | null
  info: string
  relaxed: number
  finalized: number[]
  currentEdge: [number, number] | null
  relaxedEdges: [number, number][]
}

function buildDijkstraSteps(src: number): DijkStep[] {
  const INF = Infinity
  const dist = Array(N_NODES).fill(INF)
  dist[src] = 0
  const finalized: number[] = []
  const pq: [number, number][] = [[0, src]]
  const arr: DijkStep[] = []
  let totalRelaxed = 0

  arr.push({ type: 'init', dist: [...dist], pq: pq.map(x => [...x] as [number, number]), node: null, info: `Initialize: dist[${src}]=0, all others=∞. Add node ${src} to PQ.`, relaxed: 0, finalized: [], currentEdge: null, relaxedEdges: [] })

  const adj = buildAdj()

  while (pq.length > 0) {
    pq.sort((a, b) => a[0] - b[0])
    const [d, u] = pq.shift()!
    if (finalized.includes(u)) continue
    if (d > dist[u]) continue
    finalized.push(u)

    arr.push({ type: 'extract', dist: [...dist], pq: pq.map(x => [...x] as [number, number]), node: u, info: `Extract node ${u} (dist=${d}) from PQ. Finalize.`, relaxed: totalRelaxed, finalized: [...finalized], currentEdge: null, relaxedEdges: [] })

    const relaxedEdges: [number, number][] = []
    for (const [v, w] of adj[u]) {
      if (finalized.includes(v)) continue
      const nd = dist[u] + w
      if (nd < dist[v]) {
        dist[v] = nd
        pq.push([nd, v])
        totalRelaxed++
        relaxedEdges.push([u, v])
        arr.push({ type: 'relax', dist: [...dist], pq: pq.map(x => [...x] as [number, number]), node: u, info: `Relax edge ${u}→${v} (w=${w}): dist[${v}]=${d}+${w}=${nd}. Updated!`, relaxed: totalRelaxed, finalized: [...finalized], currentEdge: [u, v], relaxedEdges: [...relaxedEdges] })
      } else {
        arr.push({ type: 'no-relax', dist: [...dist], pq: pq.map(x => [...x] as [number, number]), node: u, info: `Edge ${u}→${v} (w=${w}): dist[${v}]=${dist[v]} ≤ ${d}+${w}=${nd}. No update.`, relaxed: totalRelaxed, finalized: [...finalized], currentEdge: [u, v], relaxedEdges: [...relaxedEdges] })
      }
    }
  }

  arr.push({ type: 'done', dist: [...dist], pq: [], node: null, info: `Dijkstra complete! Distances from node ${src}: [${dist.map(d => d === INF ? '∞' : d).join(', ')}]`, relaxed: totalRelaxed, finalized: [...finalized], currentEdge: null, relaxedEdges: [] })
  return arr
}

const STEPS = buildDijkstraSteps(0)

export function GraphsShortestPathVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const steps = STEPS
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(steps.length - 1)

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()
    const W = svgRef.current.parentElement?.offsetWidth ?? 640

    const cur = steps[step]
    const INF = Infinity
    const finalSet = new Set(cur.finalized)

    const scaleX = (W - 20) / 640
    const scaledPos = NODE_POS.map(([x, y]) => [x * scaleX + 10, y] as [number, number])

    // edges
    EDGES.forEach(([u, v, w]) => {
      const [x1, y1] = scaledPos[u]
      const [x2, y2] = scaledPos[v]
      const mx = (x1 + x2) / 2
      const my = (y1 + y2) / 2

      const isCurrent = cur.currentEdge && ((cur.currentEdge[0] === u && cur.currentEdge[1] === v) || (cur.currentEdge[0] === v && cur.currentEdge[1] === u))
      const isRelaxed = cur.relaxedEdges.some(([a, b]) => (a === u && b === v) || (a === v && b === u))

      svg.append('line')
        .attr('x1', x1).attr('y1', y1).attr('x2', x2).attr('y2', y2)
        .attr('stroke', isRelaxed ? '#fcd34d' : isCurrent ? '#8b949e' : '#30363d')
        .attr('stroke-width', isCurrent || isRelaxed ? 3 : 2)

      // weight label background
      svg.append('rect').attr('x', mx - 9).attr('y', my - 13).attr('width', 18).attr('height', 14)
        .attr('rx', 3).attr('fill', '#0d1117').attr('opacity', 0.8)
      svg.append('text').attr('x', mx).attr('y', my - 2).attr('text-anchor', 'middle')
        .attr('fill', isRelaxed ? '#fcd34d' : '#8b949e').attr('font-size', 11).attr('font-family', 'JetBrains Mono')
        .text(w)
    })

    // nodes
    scaledPos.forEach(([x, y], i) => {
      const isCurrent = cur.node === i
      const isFinalized = finalSet.has(i)
      const hasDistance = cur.dist[i] !== INF

      const fill = isCurrent ? 'rgba(252,211,77,0.2)' : isFinalized ? 'rgba(74,222,128,0.15)' : '#161b22'
      const stroke = isCurrent ? '#fcd34d' : isFinalized ? '#4ade80' : '#30363d'

      svg.append('circle').attr('cx', x).attr('cy', y).attr('r', 20)
        .attr('fill', fill).attr('stroke', stroke).attr('stroke-width', isCurrent ? 3 : 2)

      svg.append('text').attr('x', x).attr('y', y + 5).attr('text-anchor', 'middle')
        .attr('fill', isCurrent ? '#fcd34d' : '#e6edf3').attr('font-size', 13).attr('font-family', 'JetBrains Mono').attr('font-weight', '600')
        .text(i)

      // distance label above node
      const distVal = cur.dist[i]
      const distColor = isCurrent ? '#fcd34d' : hasDistance ? '#4ade80' : '#8b949e'
      svg.append('text').attr('x', x).attr('y', y - 26).attr('text-anchor', 'middle')
        .attr('fill', distColor).attr('font-size', 11).attr('font-family', 'JetBrains Mono').attr('font-weight', '600')
        .text(distVal === INF ? '∞' : String(distVal))
    })

    // info
    svg.append('text').attr('x', W / 2).attr('y', 352).attr('text-anchor', 'middle')
      .attr('fill', '#8b949e').attr('font-size', 11).attr('font-family', 'JetBrains Mono')
      .text(cur.info.length > 68 ? cur.info.substring(0, 68) + '…' : cur.info)
  }, [step])

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <div className="flex flex-wrap gap-3 mb-2 text-xs font-mono text-muted">
        <span><span className="inline-block w-3 h-3 rounded-full mr-1 align-middle border border-muted bg-bg-card" />Unvisited</span>
        <span><span className="inline-block w-3 h-3 rounded-full mr-1 align-middle bg-green-400" />Finalized</span>
        <span><span className="inline-block w-3 h-3 rounded-full mr-1 align-middle bg-amber-300" />Current</span>
        <span><span className="inline-block w-2 h-2 bg-yellow-300 mr-1 align-middle inline-block" />Edge relaxed</span>
        <span className="ml-2 text-muted">Dijkstra's Algorithm — numbers above = dist[]</span>
      </div>
      <svg ref={svgRef} className="w-full" height={365} />
      <VisualizerControls step={step} maxSteps={steps.length - 1} isPlaying={isPlaying} onStepForward={stepForward} onStepBack={stepBack} onReset={reset} onTogglePlay={togglePlay} onSpeedChange={setSpeed} />
    </div>
  )
}
