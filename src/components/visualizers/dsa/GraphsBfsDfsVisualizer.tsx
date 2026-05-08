import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../useAnimationLoop'
import { VisualizerControls } from '../VisualizerControls'
import type { VisualizerProps } from '../visualizerRegistry'

// Graph: 7 nodes, 0-indexed
const EDGES: [number, number][] = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [3, 6]]
const N = 7

function buildAdj(): number[][] {
  const adj: number[][] = Array.from({ length: N }, () => [])
  EDGES.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a) })
  return adj
}

interface BfsDfsStep {
  type: string
  current: number | null
  struct: number[]   // queue or stack
  visited: number[]
  order: number[]
  action: string
  neighbors: number[]
}

function buildBFSSteps(src: number): BfsDfsStep[] {
  const adj = buildAdj()
  const visited = new Set<number>()
  const queue: number[] = []
  const result: BfsDfsStep[] = []

  visited.add(src)
  queue.push(src)

  result.push({ type: 'init', current: null, struct: [...queue], visited: [...visited], order: [], action: `Initialize: enqueue source node ${src}`, neighbors: [] })

  const order: number[] = []

  while (queue.length > 0) {
    const u = queue.shift()!
    order.push(u)
    const nbrs = adj[u].filter(nb => !visited.has(nb))

    result.push({ type: 'dequeue', current: u, struct: [...queue], visited: [...visited], order: [...order], action: `Dequeue ${u} — process node`, neighbors: adj[u] })

    nbrs.forEach(nb => { visited.add(nb); queue.push(nb) })

    if (nbrs.length > 0) {
      result.push({ type: 'enqueue', current: u, struct: [...queue], visited: [...visited], order: [...order], action: `Enqueue unvisited neighbors: [${nbrs.join(', ')}]`, neighbors: nbrs })
    } else {
      result.push({ type: 'noneighbors', current: u, struct: [...queue], visited: [...visited], order: [...order], action: `No unvisited neighbors for node ${u}`, neighbors: [] })
    }
  }

  result.push({ type: 'done', current: null, struct: [], visited: [...visited], order: [...order], action: 'BFS complete', neighbors: [] })
  return result
}

function buildDFSSteps(src: number): BfsDfsStep[] {
  const adj = buildAdj()
  const visited = new Set<number>()
  const stack: number[] = [src]
  const result: BfsDfsStep[] = []
  const order: number[] = []

  result.push({ type: 'init', current: null, struct: [...stack], visited: [...visited], order: [], action: `Initialize: push source node ${src} onto stack`, neighbors: [] })

  while (stack.length > 0) {
    const u = stack[stack.length - 1]
    stack.pop()

    if (visited.has(u)) {
      result.push({ type: 'skip', current: u, struct: [...stack], visited: [...visited], order: [...order], action: `Pop ${u} — already visited, skip`, neighbors: [] })
      continue
    }

    visited.add(u)
    order.push(u)
    const nbrs = adj[u].filter(nb => !visited.has(nb))

    result.push({ type: 'pop', current: u, struct: [...stack], visited: [...visited], order: [...order], action: `Pop ${u} — mark visited`, neighbors: adj[u] })

    const toAdd = [...nbrs].reverse()
    toAdd.forEach(nb => stack.push(nb))

    if (nbrs.length > 0) {
      result.push({ type: 'push', current: u, struct: [...stack], visited: [...visited], order: [...order], action: `Push unvisited neighbors: [${nbrs.join(', ')}]`, neighbors: nbrs })
    }
  }

  result.push({ type: 'done', current: null, struct: [], visited: [...visited], order: [...order], action: 'DFS complete', neighbors: [] })
  return result
}

const NODE_POS: [number, number][] = [
  [240, 40],
  [140, 110],
  [340, 110],
  [80, 185],
  [200, 185],
  [340, 185],
  [80, 255],
]

export function GraphsBfsDfsVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [algo, setAlgo] = useState<'bfs' | 'dfs'>('bfs')
  const [src, setSrc] = useState(0)

  const steps = algo === 'bfs' ? buildBFSSteps(src) : buildDFSSteps(src)
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(steps.length - 1)

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const cur = steps[step]
    const visited = new Set(cur.visited)
    const structSet = new Set(cur.struct)

    // edges
    EDGES.forEach(([a, b]) => {
      const [x1, y1] = NODE_POS[a]
      const [x2, y2] = NODE_POS[b]
      const bothProcessed = cur.order.includes(a) && cur.order.includes(b)
      const eitherCurrent = cur.current === a || cur.current === b
      svg.append('line')
        .attr('x1', x1).attr('y1', y1).attr('x2', x2).attr('y2', y2)
        .attr('stroke', eitherCurrent ? '#58a6ff' : bothProcessed ? '#22c55e' : '#30363d')
        .attr('stroke-width', eitherCurrent ? 3 : 2)
    })

    // nodes
    NODE_POS.forEach(([x, y], i) => {
      let fill = '#161b22'
      let stroke = '#8b949e'
      let textFill = '#e6edf3'

      if (cur.current === i) { fill = '#f59e0b'; stroke = '#fbbf24'; textFill = '#0d1117' }
      else if (structSet.has(i)) { fill = '#58a6ff'; stroke = '#3b82f6'; textFill = '#0d1117' }
      else if (cur.order.includes(i)) { fill = '#4ade80'; stroke = '#22c55e'; textFill = '#0d1117' }

      svg.append('circle').attr('cx', x).attr('cy', y).attr('r', 18)
        .attr('fill', fill).attr('stroke', stroke).attr('stroke-width', 2)
      svg.append('text').attr('x', x).attr('y', y + 5).attr('text-anchor', 'middle')
        .attr('fill', textFill).attr('font-size', 13).attr('font-family', 'JetBrains Mono').attr('font-weight', '600')
        .text(i)
    })

    // action label
    const W = svgRef.current.parentElement?.offsetWidth ?? 480
    svg.append('text').attr('x', W / 2).attr('y', 290).attr('text-anchor', 'middle')
      .attr('fill', '#8b949e').attr('font-size', 11).attr('font-family', 'JetBrains Mono')
      .text(cur.action.length > 60 ? cur.action.substring(0, 60) + '…' : cur.action)

    // order badges
    if (cur.order.length > 0) {
      const label = `Order: [${cur.order.join(' → ')}]`
      svg.append('text').attr('x', W / 2).attr('y', 308).attr('text-anchor', 'middle')
        .attr('fill', '#4ade80').attr('font-size', 10).attr('font-family', 'JetBrains Mono')
        .text(label.length > 60 ? label.substring(0, 60) + '…' : label)
    }
  }, [step, algo, src])

  function handleAlgoChange(newAlgo: 'bfs' | 'dfs') {
    setAlgo(newAlgo)
    reset()
  }

  function handleSrcChange(newSrc: number) {
    setSrc(newSrc)
    reset()
  }

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <div className="flex flex-wrap gap-2 mb-3 items-center">
        <div className="flex rounded-lg overflow-hidden border border-border">
          <button
            onClick={() => handleAlgoChange('bfs')}
            className={`px-3 py-1 text-xs font-mono transition-colors ${algo === 'bfs' ? 'bg-blue-500/20 text-blue-400 border-blue-500/50' : 'text-muted hover:text-text'}`}
          >BFS</button>
          <button
            onClick={() => handleAlgoChange('dfs')}
            className={`px-3 py-1 text-xs font-mono transition-colors ${algo === 'dfs' ? 'bg-blue-500/20 text-blue-400 border-blue-500/50' : 'text-muted hover:text-text'}`}
          >DFS</button>
        </div>
        <div className="flex items-center gap-1 text-xs text-muted font-mono">
          <span>Src:</span>
          <select
            value={src}
            onChange={e => handleSrcChange(Number(e.target.value))}
            className="bg-bg-card border border-border text-text px-2 py-1 rounded text-xs font-mono"
          >
            {Array.from({ length: N }, (_, i) => (
              <option key={i} value={i}>Node {i}</option>
            ))}
          </select>
        </div>
        <div className="flex gap-3 text-xs text-muted font-mono ml-auto">
          <span><span className="inline-block w-3 h-3 rounded-full bg-text/80 mr-1 align-middle border border-muted" />Unvisited</span>
          <span><span className="inline-block w-3 h-3 rounded-full bg-blue-400 mr-1 align-middle" />Frontier</span>
          <span><span className="inline-block w-3 h-3 rounded-full bg-green-400 mr-1 align-middle" />Processed</span>
          <span><span className="inline-block w-3 h-3 rounded-full bg-amber-400 mr-1 align-middle" />Current</span>
        </div>
      </div>
      <svg ref={svgRef} className="w-full" height={320} />
      <VisualizerControls step={step} maxSteps={steps.length - 1} isPlaying={isPlaying} onStepForward={stepForward} onStepBack={stepBack} onReset={reset} onTogglePlay={togglePlay} onSpeedChange={setSpeed} />
    </div>
  )
}
