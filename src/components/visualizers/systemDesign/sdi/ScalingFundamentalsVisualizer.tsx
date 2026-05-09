import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../../useAnimationLoop'
import { VisualizerControls } from '../../VisualizerControls'
import type { VisualizerProps } from '../../visualizerRegistry'

const BG = '#0d1117'
const CARD = '#161b22'
const BORDER = '#30363d'
const TEXT = '#e6edf3'
const MUTED = '#8b949e'
const ACCENT = '#58a6ff'
const SUCCESS = '#3fb950'
const WARN = '#f59e0b'

interface ScalingStep {
  label: string
  verticalServers: number
  verticalCpu: number
  horizontalServers: number
  description: string
}

const STEPS: ScalingStep[] = [
  { label: 'Initial State', verticalServers: 1, verticalCpu: 2, horizontalServers: 1, description: 'Single server: 2 CPU cores' },
  { label: 'Scale Up (Vertical)', verticalServers: 1, verticalCpu: 8, horizontalServers: 1, description: 'Vertical: upgrade to 8 CPU cores (bigger machine)' },
  { label: 'Scale Up (Vertical Max)', verticalServers: 1, verticalCpu: 32, horizontalServers: 1, description: 'Vertical: 32 CPUs — approaching hardware limits' },
  { label: 'Scale Out (Horizontal)', verticalServers: 1, verticalCpu: 8, horizontalServers: 4, description: 'Horizontal: 4 × 8-CPU servers behind a load balancer' },
  { label: 'Full Horizontal Scale', verticalServers: 1, verticalCpu: 8, horizontalServers: 8, description: 'Horizontal: 8 nodes — near-linear throughput, no single point of failure' },
]

function drawDiagram(
  svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
  W: number,
  step: ScalingStep,
) {
  svg.selectAll('*').remove()
  const H = 200
  const col = W / 2 - 20

  // Left panel: Vertical scaling
  const lx = 20
  svg.append('text').attr('x', lx + col / 2).attr('y', 20).attr('text-anchor', 'middle')
    .attr('fill', WARN).attr('font-size', 12).attr('font-weight', '600').text('Vertical Scaling')

  const serverW = Math.min(80, col * 0.5)
  const serverH = 20 + step.verticalCpu * 4
  const svx = lx + col / 2 - serverW / 2
  const svy = 30

  svg.append('rect').attr('x', svx).attr('y', svy).attr('width', serverW).attr('height', Math.min(serverH, 130))
    .attr('rx', 6).attr('fill', CARD).attr('stroke', WARN).attr('stroke-width', 1.5)

  // CPU dots inside server
  const cpuCols = 4
  const cpuSize = 8
  for (let i = 0; i < Math.min(step.verticalCpu, 32); i++) {
    const cx = svx + 8 + (i % cpuCols) * (cpuSize + 4)
    const cy = svy + 8 + Math.floor(i / cpuCols) * (cpuSize + 4)
    if (cy + cpuSize < svy + 130) {
      svg.append('rect').attr('x', cx).attr('y', cy).attr('width', cpuSize).attr('height', cpuSize)
        .attr('rx', 2).attr('fill', WARN).attr('opacity', 0.8)
    }
  }

  svg.append('text').attr('x', lx + col / 2).attr('y', H - 5).attr('text-anchor', 'middle')
    .attr('fill', MUTED).attr('font-size', 10).text(`${step.verticalCpu} CPUs`)

  // Divider
  svg.append('line').attr('x1', W / 2).attr('y1', 10).attr('x2', W / 2).attr('y2', H - 10)
    .attr('stroke', BORDER).attr('stroke-dasharray', '4,4')

  // Right panel: Horizontal scaling
  const rx = W / 2 + 20
  svg.append('text').attr('x', rx + col / 2).attr('y', 20).attr('text-anchor', 'middle')
    .attr('fill', SUCCESS).attr('font-size', 12).attr('font-weight', '600').text('Horizontal Scaling')

  // Load balancer
  const lbx = rx + col / 2 - 40
  const lby = 28
  svg.append('rect').attr('x', lbx).attr('y', lby).attr('width', 80).attr('height', 24)
    .attr('rx', 4).attr('fill', CARD).attr('stroke', ACCENT)
  svg.append('text').attr('x', lbx + 40).attr('y', lby + 15).attr('text-anchor', 'middle')
    .attr('fill', ACCENT).attr('font-size', 10).text('Load Balancer')

  // Servers
  const maxShow = Math.min(step.horizontalServers, 8)
  const nodeW = Math.min(50, (col - 20) / maxShow - 4)
  const nodeH = 40
  const totalW = maxShow * (nodeW + 4) - 4
  const startX = rx + col / 2 - totalW / 2

  for (let i = 0; i < maxShow; i++) {
    const nx = startX + i * (nodeW + 4)
    const ny = 70
    svg.append('line').attr('x1', rx + col / 2).attr('y1', lby + 24)
      .attr('x2', nx + nodeW / 2).attr('y2', ny)
      .attr('stroke', BORDER).attr('stroke-width', 1)
    svg.append('rect').attr('x', nx).attr('y', ny).attr('width', nodeW).attr('height', nodeH)
      .attr('rx', 4).attr('fill', CARD).attr('stroke', SUCCESS).attr('stroke-width', 1.2)
    svg.append('text').attr('x', nx + nodeW / 2).attr('y', ny + 15).attr('text-anchor', 'middle')
      .attr('fill', TEXT).attr('font-size', 9).text(`S${i + 1}`)
    svg.append('text').attr('x', nx + nodeW / 2).attr('y', ny + 28).attr('text-anchor', 'middle')
      .attr('fill', MUTED).attr('font-size', 8).text('8 CPU')
  }

  svg.append('text').attr('x', rx + col / 2).attr('y', H - 5).attr('text-anchor', 'middle')
    .attr('fill', MUTED).attr('font-size', 10).text(`${step.horizontalServers} nodes`)
}

export function ScalingFundamentalsVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(STEPS.length - 1)

  useEffect(() => {
    if (!svgRef.current) return
    const W = svgRef.current.parentElement?.offsetWidth ?? 600
    const svg = d3.select(svgRef.current).attr('height', 200)
    drawDiagram(svg, W, STEPS[step])
  }, [step])

  const cur = STEPS[step]

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <div className="mb-2 text-xs font-mono" style={{ color: BG === BG ? ACCENT : ACCENT }}>
        <span style={{ color: ACCENT }}>{cur.label}</span>
        <span style={{ color: MUTED }} className="ml-3">{cur.description}</span>
      </div>
      <svg ref={svgRef} className="w-full" height={200} />
      <VisualizerControls step={step} maxSteps={STEPS.length - 1} isPlaying={isPlaying} onStepForward={stepForward} onStepBack={stepBack} onReset={reset} onTogglePlay={togglePlay} onSpeedChange={setSpeed} />
    </div>
  )
}
