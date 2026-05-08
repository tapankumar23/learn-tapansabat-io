import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../useAnimationLoop'
import { VisualizerControls } from '../VisualizerControls'
import type { VisualizerProps } from '../visualizerRegistry'

interface SweepEvent {
  time: number
  delta: number   // +1 start, -1 end
  intervalIdx: number
}

interface SweepStep {
  eventIdx: number   // which event we just processed (-1 = init)
  activeCount: number
  maxSeen: number
  sweepX: number
  msg: string
  processedEvents: number[]
}

const INTERVALS: [number, number][] = [[0, 30], [5, 10], [15, 20]]
const COLORS = ['#58a6ff', '#4ade80', '#f59e0b']

function buildSweepSteps(): SweepStep[] {
  const events: SweepEvent[] = []
  INTERVALS.forEach(([s, e], idx) => {
    events.push({ time: s, delta: 1, intervalIdx: idx })
    events.push({ time: e, delta: -1, intervalIdx: idx })
  })
  events.sort((a, b) => a.time - b.time || a.delta - b.delta)

  const steps: SweepStep[] = []
  steps.push({ eventIdx: -1, activeCount: 0, maxSeen: 0, sweepX: 0, processedEvents: [], msg: 'Sorted events ready. Sweep line starts at 0.' })

  let active = 0
  let maxSeen = 0
  const processed: number[] = []

  for (let i = 0; i < events.length; i++) {
    const ev = events[i]
    active += ev.delta
    if (active > maxSeen) maxSeen = active
    processed.push(i)
    steps.push({
      eventIdx: i,
      activeCount: active,
      maxSeen,
      sweepX: ev.time,
      processedEvents: [...processed],
      msg: `t=${ev.time}: ${ev.delta > 0 ? 'start' : 'end'} → active=${active}, max=${maxSeen}`,
    })
  }

  return steps
}

const STEPS = buildSweepSteps()
const TIMELINE_MAX = 32

export function HashingIntervalsSweepVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const steps = STEPS
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(steps.length - 1)

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()
    const W = svgRef.current.parentElement?.offsetWidth ?? 600
    const cur = steps[step]

    const marginL = 52
    const trackW = W - marginL - 16
    const barH = 22
    const barGap = 8
    const topY = 12

    function tx(t: number) { return marginL + (t / TIMELINE_MAX) * trackW }

    // Draw interval bars
    INTERVALS.forEach(([s, e], i) => {
      const y = topY + i * (barH + barGap)
      const isActive = cur.sweepX >= s && cur.sweepX < e
      const color = COLORS[i]
      svg.append('text').attr('x', marginL - 6).attr('y', y + barH / 2 + 4)
        .attr('text-anchor', 'end').attr('fill', '#8b949e').attr('font-size', 10).attr('font-family', 'JetBrains Mono')
        .text(`[${s},${e}]`)
      svg.append('rect').attr('x', tx(s)).attr('y', y).attr('width', tx(e) - tx(s)).attr('height', barH)
        .attr('rx', 4).attr('fill', isActive ? `${color}55` : `${color}22`)
        .attr('stroke', color).attr('stroke-width', isActive ? 2 : 1)
      svg.append('text').attr('x', (tx(s) + tx(e)) / 2).attr('y', y + barH / 2 + 4)
        .attr('text-anchor', 'middle').attr('fill', color).attr('font-size', 10).attr('font-family', 'JetBrains Mono')
        .text(`I${i + 1}`)
    })

    // Sweep line
    const sweepLineX = tx(cur.sweepX)
    const totalH = INTERVALS.length * (barH + barGap) + topY
    svg.append('line').attr('x1', sweepLineX).attr('y1', topY - 4).attr('x2', sweepLineX).attr('y2', totalH + 4)
      .attr('stroke', '#e6edf3').attr('stroke-width', 1.5).attr('stroke-dasharray', '4,3')
    svg.append('text').attr('x', sweepLineX).attr('y', topY - 6).attr('text-anchor', 'middle')
      .attr('fill', '#e6edf3').attr('font-size', 9).attr('font-family', 'JetBrains Mono').text(`t=${cur.sweepX}`)

    // Active count
    const labelY = totalH + 20
    svg.append('text').attr('x', W / 2).attr('y', labelY).attr('text-anchor', 'middle')
      .attr('fill', cur.activeCount > 1 ? '#f59e0b' : '#4ade80').attr('font-size', 11).attr('font-family', 'JetBrains Mono')
      .text(`active=${cur.activeCount}  max=${cur.maxSeen}`)

    svg.append('text').attr('x', W / 2).attr('y', labelY + 16).attr('text-anchor', 'middle')
      .attr('fill', '#8b949e').attr('font-size', 10).attr('font-family', 'JetBrains Mono').text(cur.msg)
  }, [step])

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <svg ref={svgRef} className="w-full" height={130} />
      <VisualizerControls step={step} maxSteps={steps.length - 1} isPlaying={isPlaying} onStepForward={stepForward} onStepBack={stepBack} onReset={reset} onTogglePlay={togglePlay} onSpeedChange={setSpeed} />
    </div>
  )
}
