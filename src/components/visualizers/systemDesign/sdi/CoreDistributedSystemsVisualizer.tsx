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

interface CAPStep {
  label: string
  highlight: 'CP' | 'AP' | 'CA' | 'none'
  consistency: string
  description: string
}

const STEPS: CAPStep[] = [
  { label: 'CAP Theorem', highlight: 'none', consistency: '', description: 'Pick any 2 of 3: Consistency, Availability, Partition Tolerance' },
  { label: 'CP Systems', highlight: 'CP', consistency: 'Strong', description: 'CP: Strong consistency, sacrifices availability during partitions (e.g. HBase, Zookeeper)' },
  { label: 'AP Systems', highlight: 'AP', consistency: 'Eventual', description: 'AP: Always available, eventual consistency (e.g. Cassandra, DynamoDB)' },
  { label: 'CA Systems', highlight: 'CA', consistency: 'Linearizable', description: 'CA: Consistent + available but no partition tolerance — only feasible on single node' },
  { label: 'Real-world: Eventual', highlight: 'AP', consistency: 'Eventual', description: 'Eventual consistency: writes propagate asynchronously, reads may be stale briefly' },
]

function drawCAP(
  svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
  W: number,
  step: CAPStep,
) {
  svg.selectAll('*').remove()
  const H = 200
  const cx = W / 2
  const cy = H / 2 + 10
  const r = Math.min(W, H) * 0.28

  const circles = [
    { id: 'C', label: 'Consistency', angle: -90, color: ACCENT },
    { id: 'A', label: 'Availability', angle: 150, color: SUCCESS },
    { id: 'P', label: 'Partition\nTolerance', angle: 30, color: WARN },
  ]

  const positions = circles.map((c) => {
    const rad = (c.angle * Math.PI) / 180
    return { ...c, x: cx + r * 0.65 * Math.cos(rad), y: cy + r * 0.65 * Math.sin(rad) }
  })

  // Draw circles
  positions.forEach((c) => {
    svg.append('circle').attr('cx', c.x).attr('cy', c.y).attr('r', r * 0.7)
      .attr('fill', c.color).attr('fill-opacity', 0.08)
      .attr('stroke', c.color).attr('stroke-width', 1.5).attr('stroke-opacity', 0.6)
  })

  // Labels
  positions.forEach((c) => {
    const lx = cx + r * 1.1 * Math.cos((c.angle * Math.PI) / 180)
    const ly = cy + r * 1.1 * Math.sin((c.angle * Math.PI) / 180)
    const lines = c.label.split('\n')
    lines.forEach((line, i) => {
      svg.append('text').attr('x', lx).attr('y', ly + i * 13 - (lines.length - 1) * 6.5)
        .attr('text-anchor', 'middle').attr('fill', c.color).attr('font-size', 11).attr('font-weight', '600').text(line)
    })
  })

  // Intersection labels
  const intersections = [
    { id: 'CP', ax: 0, ay: -1, bx: -0.87, by: 0.5, label: 'CP', color: step.highlight === 'CP' ? ACCENT : MUTED, bold: step.highlight === 'CP' },
    { id: 'AP', ax: -0.87, ay: 0.5, bx: 0.87, by: 0.5, label: 'AP', color: step.highlight === 'AP' ? SUCCESS : MUTED, bold: step.highlight === 'AP' },
    { id: 'CA', ax: 0, ay: -1, bx: 0.87, by: 0.5, label: 'CA', color: step.highlight === 'CA' ? WARN : MUTED, bold: step.highlight === 'CA' },
  ]

  intersections.forEach((intr) => {
    const ix = cx + r * 0.32 * ((intr.ax + intr.bx) / 2)
    const iy = cy + r * 0.32 * ((intr.ay + intr.by) / 2)
    if (intr.bold) {
      svg.append('circle').attr('cx', ix).attr('cy', iy).attr('r', 16)
        .attr('fill', intr.color).attr('fill-opacity', 0.2).attr('stroke', intr.color).attr('stroke-width', 1)
    }
    svg.append('text').attr('x', ix).attr('y', iy + 4).attr('text-anchor', 'middle')
      .attr('fill', intr.color).attr('font-size', intr.bold ? 13 : 10).attr('font-weight', intr.bold ? '700' : '400').text(intr.label)
  })

  // Description
  svg.append('text').attr('x', cx).attr('y', H - 8).attr('text-anchor', 'middle')
    .attr('fill', MUTED).attr('font-size', 10).text(step.label)
}

export function CoreDistributedSystemsVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(STEPS.length - 1)

  useEffect(() => {
    if (!svgRef.current) return
    const W = svgRef.current.parentElement?.offsetWidth ?? 600
    const svg = d3.select(svgRef.current).attr('height', 200)
    drawCAP(svg, W, STEPS[step])
  }, [step])

  const cur = STEPS[step]

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <div className="mb-2 text-xs font-mono">
        <span style={{ color: ACCENT }}>{cur.label}</span>
        {cur.consistency && <span style={{ color: WARN }} className="ml-2">— {cur.consistency} consistency</span>}
      </div>
      <p className="text-xs mb-2" style={{ color: MUTED }}>{cur.description}</p>
      <svg ref={svgRef} className="w-full" height={200} />
      <VisualizerControls step={step} maxSteps={STEPS.length - 1} isPlaying={isPlaying} onStepForward={stepForward} onStepBack={stepBack} onReset={reset} onTogglePlay={togglePlay} onSpeedChange={setSpeed} />
    </div>
  )
}
