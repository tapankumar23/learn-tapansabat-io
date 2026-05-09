import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../useAnimationLoop'
import { VisualizerControls } from '../VisualizerControls'
import type { VisualizerProps } from '../visualizerRegistry'

interface OoStep {
  title: string
  subtitle: string
  nodes: Array<{ id: string; label: string; x: number; y: number; color: string; stereotype?: string }>
  edges: Array<{ from: string; to: string; type: 'inherits' | 'implements' | 'composes' | 'uses'; label?: string }>
}

const VW = 640
const VH = 220

const STEPS: OoStep[] = [
  {
    title: 'Inheritance',
    subtitle: '"is-a" relationship — subtype shares parent interface & implementation',
    nodes: [
      { id: 'vehicle', label: 'Vehicle', x: 320, y: 30, color: '#38bdf8', stereotype: 'abstract' },
      { id: 'car', label: 'Car', x: 160, y: 140, color: '#4ade80' },
      { id: 'truck', label: 'Truck', x: 320, y: 140, color: '#4ade80' },
      { id: 'bike', label: 'Bike', x: 480, y: 140, color: '#4ade80' },
    ],
    edges: [
      { from: 'car', to: 'vehicle', type: 'inherits' },
      { from: 'truck', to: 'vehicle', type: 'inherits' },
      { from: 'bike', to: 'vehicle', type: 'inherits' },
    ],
  },
  {
    title: 'Composition over Inheritance',
    subtitle: '"has-a" relationship — flexible; behaviour injected at runtime',
    nodes: [
      { id: 'robot', label: 'Robot', x: 120, y: 80, color: '#38bdf8' },
      { id: 'iMove', label: 'Movable', x: 320, y: 40, color: '#f59e0b', stereotype: 'interface' },
      { id: 'iAttk', label: 'Attackable', x: 320, y: 130, color: '#f59e0b', stereotype: 'interface' },
      { id: 'walk', label: 'WalkBehaviour', x: 520, y: 20, color: '#4ade80' },
      { id: 'fly', label: 'FlyBehaviour', x: 520, y: 80, color: '#4ade80' },
      { id: 'laser', label: 'LaserAttack', x: 520, y: 150, color: '#f87171' },
    ],
    edges: [
      { from: 'robot', to: 'iMove', type: 'composes', label: 'uses' },
      { from: 'robot', to: 'iAttk', type: 'composes', label: 'uses' },
      { from: 'walk', to: 'iMove', type: 'implements' },
      { from: 'fly', to: 'iMove', type: 'implements' },
      { from: 'laser', to: 'iAttk', type: 'implements' },
    ],
  },
  {
    title: 'Encapsulation',
    subtitle: 'Hide internals; expose only a stable public interface',
    nodes: [
      { id: 'wallet', label: 'Wallet', x: 200, y: 90, color: '#38bdf8' },
      { id: 'pub', label: '+deposit(n)\n+balance()', x: 420, y: 50, color: '#4ade80' },
      { id: 'priv', label: '-_balance\n-_transactions', x: 420, y: 140, color: '#f87171' },
    ],
    edges: [
      { from: 'wallet', to: 'pub', type: 'uses', label: 'public API' },
      { from: 'wallet', to: 'priv', type: 'composes', label: 'private state' },
    ],
  },
  {
    title: 'Polymorphism',
    subtitle: 'Same message — different behaviour depending on the receiver',
    nodes: [
      { id: 'shape', label: 'Shape', x: 320, y: 30, color: '#38bdf8', stereotype: 'abstract' },
      { id: 'circle', label: 'Circle\ndraw()→⭕', x: 140, y: 150, color: '#4ade80' },
      { id: 'rect', label: 'Rectangle\ndraw()→▬', x: 320, y: 150, color: '#a78bfa' },
      { id: 'tri', label: 'Triangle\ndraw()→△', x: 500, y: 150, color: '#f59e0b' },
    ],
    edges: [
      { from: 'circle', to: 'shape', type: 'inherits' },
      { from: 'rect', to: 'shape', type: 'inherits' },
      { from: 'tri', to: 'shape', type: 'inherits' },
    ],
  },
]

function edgeColor(type: OoStep['edges'][0]['type']) {
  if (type === 'inherits') return '#38bdf8'
  if (type === 'implements') return '#4ade80'
  if (type === 'composes') return '#f59e0b'
  return '#8b949e'
}

export function OoDesignVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(STEPS.length - 1)

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const cur = STEPS[step]

    // Arrow marker
    const defs = svg.append('defs')
    const types = ['inherits', 'implements', 'composes', 'uses'] as const
    types.forEach((t) => {
      defs.append('marker').attr('id', `arr-${t}`).attr('viewBox', '0 0 8 8').attr('refX', 8).attr('refY', 4)
        .attr('markerWidth', 6).attr('markerHeight', 6).attr('orient', 'auto')
        .append('path').attr('d', 'M0,0 L0,8 L8,4 z').attr('fill', edgeColor(t))
    })

    const nodeMap = new Map(cur.nodes.map((n) => [n.id, n]))

    // Edges
    cur.edges.forEach((e) => {
      const from = nodeMap.get(e.from)
      const to = nodeMap.get(e.to)
      if (!from || !to) return
      svg.append('line')
        .attr('x1', from.x).attr('y1', from.y + 15)
        .attr('x2', to.x).attr('y2', to.y + 15)
        .attr('stroke', edgeColor(e.type)).attr('stroke-width', 1.5)
        .attr('stroke-dasharray', e.type === 'implements' || e.type === 'uses' ? '4 3' : 'none')
        .attr('marker-end', `url(#arr-${e.type})`)
      if (e.label) {
        const mx = (from.x + to.x) / 2
        const my = (from.y + to.y) / 2
        svg.append('text').attr('x', mx).attr('y', my - 5).attr('text-anchor', 'middle')
          .attr('fill', edgeColor(e.type)).attr('font-size', 9).text(e.label)
      }
    })

    // Nodes
    cur.nodes.forEach((nd) => {
      const lines = nd.label.split('\n')
      const bh = 28 + (lines.length - 1) * 14
      const bw = 120
      svg.append('rect').attr('x', nd.x - bw / 2).attr('y', nd.y).attr('width', bw).attr('height', bh).attr('rx', 5)
        .attr('fill', '#161b22').attr('stroke', nd.color)
      if (nd.stereotype) {
        svg.append('text').attr('x', nd.x).attr('y', nd.y + 12).attr('text-anchor', 'middle')
          .attr('fill', '#8b949e').attr('font-size', 8).text(`«${nd.stereotype}»`)
      }
      lines.forEach((ln, li) => {
        svg.append('text').attr('x', nd.x).attr('y', nd.y + (nd.stereotype ? 22 : 18) + li * 14)
          .attr('text-anchor', 'middle').attr('fill', nd.color).attr('font-size', 11).attr('font-family', 'JetBrains Mono').text(ln)
      })
    })

    // Header
    svg.append('text').attr('x', 8).attr('y', 16).attr('fill', '#e6edf3').attr('font-size', 14).attr('font-weight', 700).text(cur.title)
    svg.append('text').attr('x', 8).attr('y', 28).attr('fill', '#8b949e').attr('font-size', 10).text(cur.subtitle)
  }, [step])

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <svg ref={svgRef} className="w-full" viewBox={`0 0 ${VW} ${VH}`} />
      <VisualizerControls step={step} maxSteps={STEPS.length - 1} isPlaying={isPlaying} onStepForward={stepForward} onStepBack={stepBack} onReset={reset} onTogglePlay={togglePlay} onSpeedChange={setSpeed} />
    </div>
  )
}
