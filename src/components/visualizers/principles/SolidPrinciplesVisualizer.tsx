import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../useAnimationLoop'
import { VisualizerControls } from '../VisualizerControls'
import type { VisualizerProps } from '../visualizerRegistry'

interface SolidStep {
  letter: string
  name: string
  tagline: string
  classes: Array<{ id: string; label: string; x: number; y: number; color: string }>
  edges: Array<{ from: string; to: string; label: string; dashed?: boolean }>
}

const W = 640
const H = 220

const STEPS: SolidStep[] = [
  {
    letter: 'S',
    name: 'Single Responsibility',
    tagline: 'One class — one reason to change',
    classes: [
      { id: 'ur', label: 'UserRepo', x: 80, y: 90, color: '#58a6ff' },
      { id: 'uv', label: 'UserValidator', x: 280, y: 90, color: '#4ade80' },
      { id: 'ue', label: 'UserEmailer', x: 480, y: 90, color: '#f59e0b' },
    ],
    edges: [],
  },
  {
    letter: 'O',
    name: 'Open / Closed',
    tagline: 'Open for extension, closed for modification',
    classes: [
      { id: 'shape', label: '«interface»\nShape', x: 300, y: 40, color: '#58a6ff' },
      { id: 'circle', label: 'Circle', x: 120, y: 150, color: '#4ade80' },
      { id: 'rect', label: 'Rectangle', x: 300, y: 150, color: '#4ade80' },
      { id: 'tri', label: 'Triangle', x: 480, y: 150, color: '#4ade80' },
    ],
    edges: [
      { from: 'circle', to: 'shape', label: 'implements' },
      { from: 'rect', to: 'shape', label: 'implements' },
      { from: 'tri', to: 'shape', label: 'implements' },
    ],
  },
  {
    letter: 'L',
    name: 'Liskov Substitution',
    tagline: 'Subtypes must be substitutable for their base type',
    classes: [
      { id: 'bird', label: 'Bird\n+fly()', x: 300, y: 40, color: '#58a6ff' },
      { id: 'eagle', label: 'Eagle\n+fly()', x: 150, y: 150, color: '#4ade80' },
      { id: 'penguin', label: 'Penguin\n+fly()❌', x: 450, y: 150, color: '#f87171' },
    ],
    edges: [
      { from: 'eagle', to: 'bird', label: 'extends' },
      { from: 'penguin', to: 'bird', label: 'extends (LSP ✗)', dashed: true },
    ],
  },
  {
    letter: 'I',
    name: 'Interface Segregation',
    tagline: 'Clients should not be forced to depend on interfaces they don\'t use',
    classes: [
      { id: 'iprint', label: '«interface»\nPrintable', x: 100, y: 50, color: '#58a6ff' },
      { id: 'iscan', label: '«interface»\nScannable', x: 300, y: 50, color: '#a78bfa' },
      { id: 'ifax', label: '«interface»\nFaxable', x: 500, y: 50, color: '#f59e0b' },
      { id: 'basic', label: 'BasicPrinter', x: 100, y: 160, color: '#4ade80' },
      { id: 'multi', label: 'AllInOne', x: 350, y: 160, color: '#4ade80' },
    ],
    edges: [
      { from: 'basic', to: 'iprint', label: 'impl' },
      { from: 'multi', to: 'iprint', label: 'impl' },
      { from: 'multi', to: 'iscan', label: 'impl' },
      { from: 'multi', to: 'ifax', label: 'impl' },
    ],
  },
  {
    letter: 'D',
    name: 'Dependency Inversion',
    tagline: 'Depend on abstractions, not concretions',
    classes: [
      { id: 'svc', label: 'OrderService', x: 120, y: 90, color: '#58a6ff' },
      { id: 'iRepo', label: '«interface»\nOrderRepo', x: 320, y: 90, color: '#f59e0b' },
      { id: 'pgRepo', label: 'PostgresRepo', x: 520, y: 50, color: '#4ade80' },
      { id: 'memRepo', label: 'InMemoryRepo', x: 520, y: 150, color: '#4ade80' },
    ],
    edges: [
      { from: 'svc', to: 'iRepo', label: 'depends on' },
      { from: 'pgRepo', to: 'iRepo', label: 'implements' },
      { from: 'memRepo', to: 'iRepo', label: 'implements' },
    ],
  },
]

function cx(id: string, step: SolidStep) {
  return step.classes.find((c) => c.id === id)
}

export function SolidPrinciplesVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(STEPS.length - 1)

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const cur = STEPS[step]

    // Marker
    svg.append('defs').append('marker').attr('id', 'arr').attr('viewBox', '0 0 8 8').attr('refX', 8).attr('refY', 4)
      .attr('markerWidth', 6).attr('markerHeight', 6).attr('orient', 'auto')
      .append('path').attr('d', 'M0,0 L0,8 L8,4 z').attr('fill', '#8b949e')

    // Draw edges
    cur.edges.forEach((e) => {
      const from = cx(e.from, cur)
      const to = cx(e.to, cur)
      if (!from || !to) return
      const mx = (from.x + to.x) / 2
      const my = (from.y + to.y) / 2
      svg.append('line')
        .attr('x1', from.x).attr('y1', from.y + 15)
        .attr('x2', to.x).attr('y2', to.y + 15)
        .attr('stroke', '#8b949e').attr('stroke-width', 1.5)
        .attr('stroke-dasharray', e.dashed ? '4 3' : 'none')
        .attr('marker-end', 'url(#arr)')
      svg.append('text').attr('x', mx).attr('y', my - 4).attr('text-anchor', 'middle')
        .attr('fill', '#8b949e').attr('font-size', 9).text(e.label)
    })

    // Draw class boxes
    cur.classes.forEach((cls) => {
      const lines = cls.label.split('\n')
      const bh = 30 + (lines.length - 1) * 14
      const bw = 110
      svg.append('rect').attr('x', cls.x - bw / 2).attr('y', cls.y).attr('width', bw).attr('height', bh).attr('rx', 5)
        .attr('fill', '#161b22').attr('stroke', cls.color)
      lines.forEach((ln, li) => {
        svg.append('text').attr('x', cls.x).attr('y', cls.y + 20 + li * 14).attr('text-anchor', 'middle')
          .attr('fill', cls.color).attr('font-size', 11).attr('font-family', 'JetBrains Mono').text(ln)
      })
    })

    // Letter badge
    svg.append('circle').attr('cx', 30).attr('cy', 30).attr('r', 20).attr('fill', '#f59e0b').attr('opacity', 0.15)
    svg.append('text').attr('x', 30).attr('y', 36).attr('text-anchor', 'middle').attr('fill', '#f59e0b').attr('font-size', 20).attr('font-weight', 700).text(cur.letter)

    // Title
    svg.append('text').attr('x', 58).attr('y', 24).attr('fill', '#e6edf3').attr('font-size', 13).attr('font-weight', 600).text(cur.name)
    svg.append('text').attr('x', 58).attr('y', 38).attr('fill', '#8b949e').attr('font-size', 10).text(cur.tagline)
  }, [step])

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <svg ref={svgRef} className="w-full" viewBox={`0 0 ${W} ${H}`} />
      <VisualizerControls step={step} maxSteps={STEPS.length - 1} isPlaying={isPlaying} onStepForward={stepForward} onStepBack={stepBack} onReset={reset} onTogglePlay={togglePlay} onSpeedChange={setSpeed} />
    </div>
  )
}
