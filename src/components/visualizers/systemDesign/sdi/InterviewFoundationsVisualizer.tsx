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

interface FlowStep {
  label: string
  activeNodes: string[]
  description: string
}

const FRAMEWORK_NODES = [
  { id: 'clarify', label: 'Clarify\nRequirements', x: 0.15, y: 0.18, color: ACCENT, time: '5m' },
  { id: 'estimate', label: 'Scale\nEstimates', x: 0.5, y: 0.18, color: WARN, time: '5m' },
  { id: 'api', label: 'API\nDesign', x: 0.85, y: 0.18, color: SUCCESS, time: '5m' },
  { id: 'hld', label: 'High-Level\nDesign', x: 0.5, y: 0.55, color: ACCENT, time: '15m' },
  { id: 'ddeep', label: 'Deep\nDive', x: 0.15, y: 0.88, color: WARN, time: '10m' },
  { id: 'tradeoffs', label: 'Trade-offs\n& Wrap-up', x: 0.85, y: 0.88, color: MUTED, time: '5m' },
]

const FRAMEWORK_EDGES = [
  { from: 'clarify', to: 'estimate' },
  { from: 'estimate', to: 'api' },
  { from: 'api', to: 'hld' },
  { from: 'clarify', to: 'hld' },
  { from: 'hld', to: 'ddeep' },
  { from: 'hld', to: 'tradeoffs' },
]

const STEPS: FlowStep[] = [
  { label: 'System Design Framework', activeNodes: [], description: '45-minute structured approach to system design interviews' },
  { label: 'Step 1: Clarify Requirements', activeNodes: ['clarify'], description: 'Ask functional + non-functional requirements. Who are the users? What scale? SLAs?' },
  { label: 'Step 2: Scale Estimates', activeNodes: ['clarify', 'estimate'], description: 'QPS, storage, bandwidth. Back-of-envelope: read vs write ratio, data size' },
  { label: 'Step 3: API Design', activeNodes: ['clarify', 'estimate', 'api'], description: 'Define endpoints/schemas before jumping to architecture. Align with requirements.' },
  { label: 'Step 4: High-Level Design', activeNodes: ['clarify', 'estimate', 'api', 'hld'], description: 'Draw boxes and arrows. Client → LB → Services → DB/Cache. Keep it simple first.' },
  { label: 'Step 5: Deep Dive', activeNodes: ['clarify', 'estimate', 'api', 'hld', 'ddeep'], description: 'Bottleneck analysis, scaling strategies, consistency, failure modes' },
  { label: 'Step 6: Trade-offs', activeNodes: ['clarify', 'estimate', 'api', 'hld', 'ddeep', 'tradeoffs'], description: 'Discuss alternatives, why you chose X over Y, future improvements. Show seniority.' },
]

function drawFramework(
  svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
  W: number,
  step: FlowStep,
) {
  svg.selectAll('*').remove()
  const H = 200

  // Arrow defs
  const defs = svg.append('defs')
  const makeMarker = (id: string, color: string) => {
    const m = defs.append('marker').attr('id', id).attr('markerWidth', 7).attr('markerHeight', 7)
      .attr('refX', 6).attr('refY', 3).attr('orient', 'auto')
    m.append('path').attr('d', 'M0,0 L0,6 L7,3 z').attr('fill', color)
  }
  makeMarker('arr-active', ACCENT)
  makeMarker('arr-dim', BORDER)

  // Edges
  FRAMEWORK_EDGES.forEach((e) => {
    const from = FRAMEWORK_NODES.find((n) => n.id === e.from)!
    const to = FRAMEWORK_NODES.find((n) => n.id === e.to)!
    const active = step.activeNodes.includes(e.from) && step.activeNodes.includes(e.to)
    svg.append('line')
      .attr('x1', from.x * W).attr('y1', from.y * H)
      .attr('x2', to.x * W).attr('y2', to.y * H)
      .attr('stroke', active ? ACCENT : BORDER).attr('stroke-width', active ? 1.5 : 0.8)
      .attr('stroke-dasharray', active ? '' : '3,3')
      .attr('marker-end', active ? 'url(#arr-active)' : 'url(#arr-dim)')
  })

  // Nodes
  FRAMEWORK_NODES.forEach((n) => {
    const isActive = step.activeNodes.includes(n.id)
    const nx = n.x * W
    const ny = n.y * H
    const lines = n.label.split('\n')
    svg.append('rect').attr('x', nx - 42).attr('y', ny - 22).attr('width', 84).attr('height', 44)
      .attr('rx', 8).attr('fill', isActive ? `${n.color}22` : CARD).attr('stroke', isActive ? n.color : BORDER)
      .attr('stroke-width', isActive ? 2 : 1)
    lines.forEach((line, i) => {
      svg.append('text').attr('x', nx).attr('y', ny + (i - (lines.length - 1) / 2) * 13 + 4)
        .attr('text-anchor', 'middle').attr('fill', isActive ? n.color : MUTED)
        .attr('font-size', 9).attr('font-weight', isActive ? '700' : '400').text(line)
    })
    if (isActive) {
      svg.append('text').attr('x', nx + 38).attr('y', ny - 14)
        .attr('fill', MUTED).attr('font-size', 8).text(n.time)
    }
  })
}

export function InterviewFoundationsVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(STEPS.length - 1)

  useEffect(() => {
    if (!svgRef.current) return
    const W = svgRef.current.parentElement?.offsetWidth ?? 600
    const svg = d3.select(svgRef.current).attr('height', 200)
    drawFramework(svg, W, STEPS[step])
  }, [step])

  const cur = STEPS[step]

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <div className="mb-2 text-xs font-mono">
        <span style={{ color: ACCENT }}>{cur.label}</span>
        <span style={{ color: MUTED }} className="ml-3">{cur.description}</span>
      </div>
      <svg ref={svgRef} className="w-full" height={200} />
      <VisualizerControls step={step} maxSteps={STEPS.length - 1} isPlaying={isPlaying} onStepForward={stepForward} onStepBack={stepBack} onReset={reset} onTogglePlay={togglePlay} onSpeedChange={setSpeed} />
    </div>
  )
}
