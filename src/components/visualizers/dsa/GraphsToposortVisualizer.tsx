import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../useAnimationLoop'
import { VisualizerControls } from '../VisualizerControls'
import type { VisualizerProps } from '../visualizerRegistry'

// DAG: 5 nodes (course prereqs)
// 0→2, 0→3, 1→3, 1→4, 2→4
const NODE_LABELS = ['Math 101', 'CS 101', 'Algorithms', 'Data Struct', 'OS Design']
const BASE_EDGES: [number, number][] = [[0, 2], [0, 3], [1, 3], [1, 4], [2, 4]]
const N_NODES = 5

const NODE_POS: [number, number][] = [
  [90, 155],
  [90, 260],
  [280, 85],
  [280, 250],
  [470, 170],
]

interface TopoStep {
  info: string
  inDeg: number[]
  queue: number[]
  topo: number[]
  activeNode: number | null
  doneNodes: number[]
}

function buildKahnSteps(): TopoStep[] {
  const adj: number[][] = Array.from({ length: N_NODES }, () => [])
  const ind = Array(N_NODES).fill(0)
  BASE_EDGES.forEach(([s, t]) => { adj[s].push(t); ind[t]++ })

  const out: TopoStep[] = []
  const topoArr: number[] = []

  out.push({ info: 'Compute in-degree for each node. Nodes with in-degree 0 have no prerequisites.', inDeg: [...ind], queue: [], topo: [], activeNode: null, doneNodes: [] })

  const queue: number[] = []
  for (let k = 0; k < N_NODES; k++) if (ind[k] === 0) queue.push(k)
  const doneNodes: number[] = []

  out.push({ info: `Nodes with in-degree 0: [${queue.join(', ')}] — add them to queue.`, inDeg: [...ind], queue: [...queue], topo: [], activeNode: null, doneNodes: [] })

  while (queue.length > 0) {
    const u = queue.shift()!
    topoArr.push(u)
    doneNodes.push(u)

    out.push({ info: `Dequeue node ${u} (${NODE_LABELS[u]}). Add to topo order.`, inDeg: [...ind], queue: [...queue], topo: [...topoArr], activeNode: u, doneNodes: [...doneNodes] })

    const newlyQueued: number[] = []
    adj[u].forEach(v => {
      ind[v]--
      if (ind[v] === 0) { queue.push(v); newlyQueued.push(v) }
    })

    if (adj[u].length > 0) {
      out.push({
        info: `Decrement in-degrees of ${u}'s neighbors: [${adj[u].join(', ')}].${newlyQueued.length ? ` Node(s) [${newlyQueued.join(', ')}] reach in-degree 0, enqueue.` : ''}`,
        inDeg: [...ind], queue: [...queue], topo: [...topoArr], activeNode: u, doneNodes: [...doneNodes]
      })
    }
  }

  if (topoArr.length < N_NODES) {
    out.push({ info: `Only ${topoArr.length} of ${N_NODES} nodes placed. A cycle exists — no valid ordering!`, inDeg: [...ind], queue: [], topo: [...topoArr], activeNode: null, doneNodes: [...doneNodes] })
  } else {
    out.push({ info: `Done! Topological order: [${topoArr.join(' → ')}]. All ${N_NODES} nodes placed.`, inDeg: [...ind], queue: [], topo: [...topoArr], activeNode: null, doneNodes: [...doneNodes] })
  }
  return out
}

const STEPS = buildKahnSteps()

export function GraphsToposortVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const steps = STEPS
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(steps.length - 1)

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()
    const W = svgRef.current.parentElement?.offsetWidth ?? 560

    const cur = steps[step]
    const doneSet = new Set(cur.doneNodes)
    const queueSet = new Set(cur.queue)

    // defs (arrow marker)
    const defs = svg.append('defs')
    defs.append('marker').attr('id', 'ts-arrow').attr('viewBox', '0 -5 10 10')
      .attr('refX', 26).attr('refY', 0).attr('markerWidth', 6).attr('markerHeight', 6).attr('orient', 'auto')
      .append('path').attr('d', 'M0,-5L10,0L0,5').attr('fill', '#30363d')

    // edges — draw as paths with slight curve
    BASE_EDGES.forEach(([s, t]) => {
      const [x1, y1] = NODE_POS[s]
      const [x2, y2] = NODE_POS[t]
      const mx = (x1 + x2) / 2 - (y2 - y1) * 0.15
      const my = (y1 + y2) / 2 + (x2 - x1) * 0.15
      const isDone = doneSet.has(s)
      const isActive = cur.activeNode === s

      svg.append('path')
        .attr('d', `M${x1},${y1} Q${mx},${my} ${x2},${y2}`)
        .attr('fill', 'none')
        .attr('stroke', isActive ? '#f87171' : isDone ? '#4ade80' : '#30363d')
        .attr('stroke-width', isActive ? 2.5 : 1.5)
        .attr('marker-end', 'url(#ts-arrow)')
    })

    // nodes
    NODE_POS.forEach(([x, y], i) => {
      let fill = '#161b22'
      let stroke = '#30363d'
      let textFill = '#e6edf3'

      if (cur.activeNode === i) { fill = 'rgba(248,113,113,0.2)'; stroke = '#f87171'; textFill = '#f87171' }
      else if (doneSet.has(i)) { fill = 'rgba(74,222,128,0.15)'; stroke = '#4ade80'; textFill = '#4ade80' }
      else if (queueSet.has(i)) { fill = 'rgba(248,113,113,0.08)'; stroke = 'rgba(248,113,113,0.5)' }

      const scaleX = W / 560
      const nx = x * scaleX
      svg.append('circle').attr('cx', nx).attr('cy', y).attr('r', 26)
        .attr('fill', fill).attr('stroke', stroke).attr('stroke-width', cur.activeNode === i ? 2.5 : 1.5)

      // node number
      svg.append('text').attr('x', nx).attr('y', y - 4).attr('text-anchor', 'middle')
        .attr('fill', textFill).attr('font-size', 16).attr('font-family', 'JetBrains Mono').attr('font-weight', '600')
        .text(i)

      // in-degree badge
      const indegVal = cur.inDeg[i]
      const indegColor = indegVal === 0 && !doneSet.has(i) ? '#4ade80' : '#8b949e'
      svg.append('text').attr('x', nx).attr('y', y + 14).attr('text-anchor', 'middle')
        .attr('fill', indegColor).attr('font-size', 9).attr('font-family', 'JetBrains Mono')
        .text(`in:${indegVal}`)
    })

    // info text
    svg.append('text').attr('x', W / 2).attr('y', 318).attr('text-anchor', 'middle')
      .attr('fill', '#8b949e').attr('font-size', 11).attr('font-family', 'JetBrains Mono')
      .text(cur.info.length > 65 ? cur.info.substring(0, 65) + '…' : cur.info)

    // topo order
    if (cur.topo.length > 0) {
      svg.append('text').attr('x', W / 2).attr('y', 335).attr('text-anchor', 'middle')
        .attr('fill', '#4ade80').attr('font-size', 10).attr('font-family', 'JetBrains Mono')
        .text(`Order: [${cur.topo.join(' → ')}]`)
    }
  }, [step])

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <div className="flex flex-wrap gap-3 mb-2 text-xs font-mono text-muted">
        <span><span className="inline-block w-3 h-3 rounded-full mr-1 align-middle border border-muted bg-bg-card" />Unvisited</span>
        <span><span className="inline-block w-3 h-3 rounded-full mr-1 align-middle" style={{ background: 'rgba(248,113,113,0.4)' }} />In Queue</span>
        <span><span className="inline-block w-3 h-3 rounded-full mr-1 align-middle bg-red-400" />Active</span>
        <span><span className="inline-block w-3 h-3 rounded-full mr-1 align-middle bg-green-400" />Done</span>
        <span className="ml-2 text-muted">Kahn's BFS Topological Sort</span>
      </div>
      <svg ref={svgRef} className="w-full" height={345} />
      <VisualizerControls step={step} maxSteps={steps.length - 1} isPlaying={isPlaying} onStepForward={stepForward} onStepBack={stepBack} onReset={reset} onTogglePlay={togglePlay} onSpeedChange={setSpeed} />
    </div>
  )
}
