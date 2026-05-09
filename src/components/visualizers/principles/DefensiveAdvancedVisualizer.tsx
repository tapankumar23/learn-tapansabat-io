import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../useAnimationLoop'
import { VisualizerControls } from '../VisualizerControls'
import type { VisualizerProps } from '../visualizerRegistry'

interface FlowNode {
  id: string
  label: string
  x: number
  y: number
  type: 'start' | 'guard' | 'happy' | 'error' | 'end'
}

interface FlowEdge {
  from: string
  to: string
  label: string
  ok: boolean
}

interface DefensiveStep {
  title: string
  subtitle: string
  nodes: FlowNode[]
  edges: FlowEdge[]
  codeLines: string[]
  highlightLines: number[]
}

const VW = 640
const VH = 240

const STEPS: DefensiveStep[] = [
  {
    title: 'Guard Clauses — Remove Nesting',
    subtitle: 'Validate preconditions at the top, return early, keep the happy path flat',
    nodes: [
      { id: 'start', label: 'Enter\nprocessOrder()', x: 100, y: 110, type: 'start' },
      { id: 'g1', label: 'order\nexists?', x: 230, y: 110, type: 'guard' },
      { id: 'g2', label: 'items\nnon-empty?', x: 360, y: 110, type: 'guard' },
      { id: 'g3', label: 'user\nactive?', x: 490, y: 110, type: 'guard' },
      { id: 'happy', label: 'Process\nOrder ✓', x: 490, y: 200, type: 'happy' },
      { id: 'err1', label: 'throw\n"no order"', x: 230, y: 30, type: 'error' },
      { id: 'err2', label: 'throw\n"empty cart"', x: 360, y: 30, type: 'error' },
      { id: 'err3', label: 'throw\n"inactive"', x: 580, y: 30, type: 'error' },
    ],
    edges: [
      { from: 'start', to: 'g1', label: '', ok: true },
      { from: 'g1', to: 'g2', label: 'yes', ok: true },
      { from: 'g1', to: 'err1', label: 'no', ok: false },
      { from: 'g2', to: 'g3', label: 'yes', ok: true },
      { from: 'g2', to: 'err2', label: 'no', ok: false },
      { from: 'g3', to: 'happy', label: 'yes', ok: true },
      { from: 'g3', to: 'err3', label: 'no', ok: false },
    ],
    codeLines: [
      'function processOrder(order, user) {',
      '  if (!order) throw new Error("no order")',
      '  if (!order.items.length) throw new Error("empty")',
      '  if (!user.active) throw new Error("inactive")',
      '  // happy path — flat & readable',
      '  fulfill(order)',
      '}',
    ],
    highlightLines: [1, 2, 3],
  },
  {
    title: 'Null Object Pattern',
    subtitle: 'Return a safe default instead of null — eliminates null checks at call sites',
    nodes: [
      { id: 'find', label: 'findUser(id)', x: 100, y: 110, type: 'start' },
      { id: 'found', label: 'User\nfound?', x: 250, y: 110, type: 'guard' },
      { id: 'real', label: 'Real\nUser', x: 380, y: 60, type: 'happy' },
      { id: 'null', label: 'NullUser\n(safe stub)', x: 380, y: 160, type: 'error' },
      { id: 'caller', label: 'Caller\nuser.greet()', x: 540, y: 110, type: 'end' },
    ],
    edges: [
      { from: 'find', to: 'found', label: '', ok: true },
      { from: 'found', to: 'real', label: 'yes', ok: true },
      { from: 'found', to: 'null', label: 'no', ok: false },
      { from: 'real', to: 'caller', label: '', ok: true },
      { from: 'null', to: 'caller', label: '', ok: true },
    ],
    codeLines: [
      'class NullUser {',
      '  greet() { return "Hello, Guest" }',
      '  isNull = true',
      '}',
      'function findUser(id: string): User {',
      '  return db.find(id) ?? new NullUser()',
      '}',
    ],
    highlightLines: [0, 1, 2, 3, 5],
  },
  {
    title: 'Fail Fast',
    subtitle: 'Detect problems at the earliest possible moment — never let invalid state propagate',
    nodes: [
      { id: 'input', label: 'Receive\nInput', x: 80, y: 110, type: 'start' },
      { id: 'val', label: 'Validate\nSchema', x: 220, y: 110, type: 'guard' },
      { id: 'type', label: 'Type\nCheck', x: 360, y: 110, type: 'guard' },
      { id: 'biz', label: 'Business\nRules', x: 500, y: 110, type: 'guard' },
      { id: 'ok', label: 'Process ✓', x: 500, y: 195, type: 'happy' },
      { id: 'badval', label: '400 Bad\nRequest', x: 220, y: 30, type: 'error' },
      { id: 'badtype', label: '422 Type\nError', x: 360, y: 30, type: 'error' },
      { id: 'badbiz', label: '409 Rule\nViolation', x: 600, y: 30, type: 'error' },
    ],
    edges: [
      { from: 'input', to: 'val', label: '', ok: true },
      { from: 'val', to: 'type', label: 'ok', ok: true },
      { from: 'val', to: 'badval', label: 'fail', ok: false },
      { from: 'type', to: 'biz', label: 'ok', ok: true },
      { from: 'type', to: 'badtype', label: 'fail', ok: false },
      { from: 'biz', to: 'ok', label: 'ok', ok: true },
      { from: 'biz', to: 'badbiz', label: 'fail', ok: false },
    ],
    codeLines: [
      'function handle(raw: unknown) {',
      '  const dto = schema.parse(raw)    // throws 400',
      '  const typed = typeCheck(dto)     // throws 422',
      '  enforceRules(typed)              // throws 409',
      '  return process(typed)',
      '}',
    ],
    highlightLines: [1, 2, 3],
  },
]

function nodeColor(type: FlowNode['type']) {
  if (type === 'start') return '#58a6ff'
  if (type === 'guard') return '#f59e0b'
  if (type === 'happy') return '#4ade80'
  if (type === 'error') return '#f87171'
  return '#8b949e'
}

export function DefensiveAdvancedVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(STEPS.length - 1)

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const cur = STEPS[step]

    // Arrow markers
    const defs = svg.append('defs')
    ;(['ok', 'fail'] as const).forEach((k) => {
      defs.append('marker').attr('id', `arr-${k}`).attr('viewBox', '0 0 8 8').attr('refX', 8).attr('refY', 4)
        .attr('markerWidth', 5).attr('markerHeight', 5).attr('orient', 'auto')
        .append('path').attr('d', 'M0,0 L0,8 L8,4 z').attr('fill', k === 'ok' ? '#4ade80' : '#f87171')
    })

    const nodeMap = new Map(cur.nodes.map((n) => [n.id, n]))

    // Edges
    cur.edges.forEach((e) => {
      const from = nodeMap.get(e.from)
      const to = nodeMap.get(e.to)
      if (!from || !to) return
      const color = e.ok ? '#4ade80' : '#f87171'
      svg.append('line')
        .attr('x1', from.x).attr('y1', from.y + 12)
        .attr('x2', to.x).attr('y2', to.y + 12)
        .attr('stroke', color).attr('stroke-width', 1.5)
        .attr('marker-end', `url(#arr-${e.ok ? 'ok' : 'fail'})`)
      if (e.label) {
        svg.append('text').attr('x', (from.x + to.x) / 2).attr('y', (from.y + to.y) / 2 + 6)
          .attr('text-anchor', 'middle').attr('fill', color).attr('font-size', 9).text(e.label)
      }
    })

    // Nodes
    cur.nodes.forEach((nd) => {
      const lines = nd.label.split('\n')
      const bh = 28 + (lines.length - 1) * 13
      const bw = 90
      const shape = nd.type === 'guard' ? 'diamond' : 'rect'
      if (shape === 'diamond') {
        const cx = nd.x, cy = nd.y + bh / 2
        const hw = bw / 2, hh = bh / 2
        svg.append('polygon').attr('points', `${cx},${cy - hh} ${cx + hw},${cy} ${cx},${cy + hh} ${cx - hw},${cy}`)
          .attr('fill', '#161b22').attr('stroke', nodeColor(nd.type))
      } else {
        svg.append('rect').attr('x', nd.x - bw / 2).attr('y', nd.y).attr('width', bw).attr('height', bh).attr('rx', 5)
          .attr('fill', '#161b22').attr('stroke', nodeColor(nd.type))
      }
      lines.forEach((ln, li) => {
        svg.append('text').attr('x', nd.x).attr('y', nd.y + 18 + li * 13).attr('text-anchor', 'middle')
          .attr('fill', nodeColor(nd.type)).attr('font-size', 10).attr('font-family', 'JetBrains Mono').text(ln)
      })
    })

    // Header
    svg.append('text').attr('x', 8).attr('y', 14).attr('fill', '#34d399').attr('font-size', 12).attr('font-weight', 700).text(cur.title)
    svg.append('text').attr('x', 8).attr('y', 26).attr('fill', '#8b949e').attr('font-size', 9.5).text(cur.subtitle)
  }, [step])

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <svg ref={svgRef} className="w-full" viewBox={`0 0 ${VW} ${VH}`} />
      {/* Code reference below the diagram */}
      <div className="mt-2 rounded border border-border bg-[#0d1117] p-2 font-mono text-xs overflow-x-auto">
        {STEPS[step].codeLines.map((line, i) => (
          <div key={i} className={STEPS[step].highlightLines.includes(i) ? 'text-[#f59e0b] bg-[#f59e0b1a]' : 'text-[#8b949e]'}>
            {line || ' '}
          </div>
        ))}
      </div>
      <VisualizerControls step={step} maxSteps={STEPS.length - 1} isPlaying={isPlaying} onStepForward={stepForward} onStepBack={stepBack} onReset={reset} onTogglePlay={togglePlay} onSpeedChange={setSpeed} />
    </div>
  )
}
