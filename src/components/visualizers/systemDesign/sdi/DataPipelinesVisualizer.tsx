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

const NUM_PARTITIONS = 3
const NUM_CONSUMERS = 2

interface KafkaStep {
  label: string
  producerActive: boolean
  activePartition: number
  consumerOffsets: number[]
  messageAt: { partition: number; offset: number } | null
  description: string
}

const STEPS: KafkaStep[] = [
  { label: 'Kafka Topic', producerActive: false, activePartition: -1, consumerOffsets: [0, 0, 0], messageAt: null, description: 'Topic "events" with 3 partitions. Messages are ordered within each partition.' },
  { label: 'Producer Publishes', producerActive: true, activePartition: 0, consumerOffsets: [0, 0, 0], messageAt: { partition: 0, offset: 4 }, description: 'Producer hashes key → partition 0. Message appended at offset 4.' },
  { label: 'Round-robin Write', producerActive: true, activePartition: 1, consumerOffsets: [0, 0, 0], messageAt: { partition: 1, offset: 3 }, description: 'Next message → partition 1 (round-robin or key-hash). Each partition is independent.' },
  { label: 'Consumer Group A reads P0', producerActive: false, activePartition: 0, consumerOffsets: [4, 0, 0], messageAt: null, description: 'Consumer A reads partition 0 up to offset 4. Commits offset.' },
  { label: 'Consumer Group A reads P1', producerActive: false, activePartition: 1, consumerOffsets: [4, 3, 0], messageAt: null, description: 'Consumer B (same group) reads partition 1. One consumer per partition within a group.' },
  { label: 'Lag: Consumer behind', producerActive: true, activePartition: 2, consumerOffsets: [4, 3, 0], messageAt: { partition: 2, offset: 6 }, description: 'Partition 2 has offset 6 but consumer hasn\'t read it yet — consumer lag = 6' },
]

const PARTITION_OFFSETS = [5, 4, 7] // total messages per partition

function drawKafka(
  svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
  W: number,
  step: KafkaStep,
) {
  svg.selectAll('*').remove()
  const H = 200

  // Producer
  const prodX = 30
  const prodY = H / 2
  svg.append('rect').attr('x', prodX - 28).attr('y', prodY - 22).attr('width', 56).attr('height', 44)
    .attr('rx', 6).attr('fill', CARD).attr('stroke', step.producerActive ? WARN : BORDER).attr('stroke-width', step.producerActive ? 2 : 1)
  svg.append('text').attr('x', prodX).attr('y', prodY - 4).attr('text-anchor', 'middle')
    .attr('fill', step.producerActive ? WARN : MUTED).attr('font-size', 9).attr('font-weight', '600').text('Producer')
  svg.append('text').attr('x', prodX).attr('y', prodY + 10).attr('text-anchor', 'middle')
    .attr('fill', MUTED).attr('font-size', 8).text('(publisher)')

  // Kafka broker (center column)
  const brokerX = W * 0.42
  const partH = 40
  const partW = W * 0.28
  const partGap = 8
  const totalH = NUM_PARTITIONS * partH + (NUM_PARTITIONS - 1) * partGap
  const startY = (H - totalH) / 2

  svg.append('text').attr('x', brokerX + partW / 2).attr('y', startY - 8)
    .attr('text-anchor', 'middle').attr('fill', ACCENT).attr('font-size', 11).attr('font-weight', '600').text('Kafka Broker')

  for (let p = 0; p < NUM_PARTITIONS; p++) {
    const py = startY + p * (partH + partGap)
    const isActive = step.activePartition === p
    const lag = PARTITION_OFFSETS[p] - step.consumerOffsets[p]

    svg.append('rect').attr('x', brokerX).attr('y', py).attr('width', partW).attr('height', partH)
      .attr('rx', 4).attr('fill', CARD).attr('stroke', isActive ? ACCENT : BORDER).attr('stroke-width', isActive ? 2 : 1)

    svg.append('text').attr('x', brokerX + 6).attr('y', py + 13).attr('fill', MUTED).attr('font-size', 8).text(`P${p}`)

    // Message slots
    const slots = PARTITION_OFFSETS[p]
    const slotW = (partW - 24) / slots
    for (let s = 0; s < slots; s++) {
      const sx = brokerX + 20 + s * slotW
      const consumed = s < step.consumerOffsets[p]
      const isNew = step.messageAt?.partition === p && s === step.messageAt.offset
      svg.append('rect').attr('x', sx).attr('y', py + 6).attr('width', slotW - 2).attr('height', partH - 12)
        .attr('rx', 2)
        .attr('fill', isNew ? WARN : consumed ? 'rgba(63,185,80,0.25)' : 'rgba(88,166,255,0.15)')
        .attr('stroke', isNew ? WARN : consumed ? SUCCESS : BORDER).attr('stroke-width', 0.8)
      if (isNew) {
        svg.append('text').attr('x', sx + slotW / 2 - 1).attr('y', py + 20)
          .attr('text-anchor', 'middle').attr('fill', WARN).attr('font-size', 8).text('NEW')
      }
    }

    // Lag indicator
    if (lag > 0) {
      svg.append('text').attr('x', brokerX + partW + 4).attr('y', py + partH / 2 + 4)
        .attr('fill', RED).attr('font-size', 8).text(`lag:${lag}`)
    }

    // Producer arrow
    if (isActive && step.producerActive) {
      svg.append('line').attr('x1', prodX + 28).attr('y1', prodY).attr('x2', brokerX - 4).attr('y2', py + partH / 2)
        .attr('stroke', WARN).attr('stroke-width', 1.5).attr('stroke-dasharray', '3,2')
    }
  }

  // Consumers
  const consX = W * 0.82
  const consLabels = ['Consumer A', 'Consumer B']
  consLabels.forEach((label, i) => {
    const cy = startY + i * (totalH / (NUM_CONSUMERS - 0.5))
    const assignedPartition = i === 0 ? 0 : 1
    svg.append('rect').attr('x', consX - 36).attr('y', cy - 18).attr('width', 72).attr('height', 36)
      .attr('rx', 6).attr('fill', CARD).attr('stroke', step.activePartition === assignedPartition && !step.producerActive ? SUCCESS : BORDER).attr('stroke-width', 1.5)
    svg.append('text').attr('x', consX).attr('y', cy - 2).attr('text-anchor', 'middle')
      .attr('fill', SUCCESS).attr('font-size', 9).attr('font-weight', '600').text(label)
    svg.append('text').attr('x', consX).attr('y', cy + 12).attr('text-anchor', 'middle')
      .attr('fill', MUTED).attr('font-size', 8).text(`offset: ${step.consumerOffsets[i]}`)

    // Consumer read arrow
    const srcY = startY + assignedPartition * (partH + partGap) + partH / 2
    svg.append('line').attr('x1', brokerX + partW + 2).attr('y1', srcY).attr('x2', consX - 36).attr('y2', cy)
      .attr('stroke', step.activePartition === assignedPartition && !step.producerActive ? SUCCESS : BORDER)
      .attr('stroke-width', step.activePartition === assignedPartition && !step.producerActive ? 1.5 : 0.8)
      .attr('stroke-dasharray', '3,2')
  })
}

export function DataPipelinesVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(STEPS.length - 1)

  useEffect(() => {
    if (!svgRef.current) return
    const W = svgRef.current.parentElement?.offsetWidth ?? 600
    const svg = d3.select(svgRef.current).attr('height', 200)
    drawKafka(svg, W, STEPS[step])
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
