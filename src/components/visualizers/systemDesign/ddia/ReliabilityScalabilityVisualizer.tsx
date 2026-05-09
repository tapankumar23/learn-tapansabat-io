import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../../useAnimationLoop'
import { VisualizerControls } from '../../VisualizerControls'
import type { VisualizerProps } from '../../visualizerRegistry'
import { COLORS } from './ddiaUtils'

// Steps:
// 0 - initial: show 3 servers + 1 client, normal state
// 1 - write request from client to leader (load balancer)
// 2 - fan-out to replica servers (leader replicates to followers)
// 3 - fault: one server goes red
// 4 - recovery: failover, traffic rerouted, server recovers green

const N_STEPS = 4

interface Frame {
  title: string
  description: string
  faultIdx: number   // -1 = no fault
  lagOpacity: number // show lag indicator
  dotPhase: 'none' | 'write' | 'replicate' | 'failover'
}

const FRAMES: Frame[] = [
  { title: 'Steady State', description: 'Client sends requests through load balancer to 3 healthy servers.', faultIdx: -1, lagOpacity: 0, dotPhase: 'none' },
  { title: 'Write Request', description: 'Client write arrives at load balancer → routed to leader server.', faultIdx: -1, lagOpacity: 0, dotPhase: 'write' },
  { title: 'Replication', description: 'Leader replicates data to follower replicas (synchronous or async).', faultIdx: -1, lagOpacity: 1, dotPhase: 'replicate' },
  { title: 'Fault & Recovery', description: 'Server S2 fails. Load balancer detects fault → traffic rerouted to S1 & S3.', faultIdx: 1, lagOpacity: 0, dotPhase: 'failover' },
  { title: 'Healed', description: 'S2 recovers. Replica catches up via replication log. Cluster healthy again.', faultIdx: -1, lagOpacity: 0, dotPhase: 'none' },
]

export function ReliabilityScalabilityVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(N_STEPS)

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const W = svgRef.current.parentElement?.offsetWidth ?? 560
    const H = 220
    const frame = FRAMES[step] ?? FRAMES[0]

    // Colors
    const BG_CARD = '#161b22'
    const BORDER = COLORS.BORDER
    const ACCENT = COLORS.BLUE
    const MUTED = COLORS.MUTED
    const SUCCESS = COLORS.GREEN
    const DANGER = COLORS.DANGER
    const AMBER = COLORS.AMBER

    // Layout
    const clientX = 60, clientY = H / 2
    const lbX = W / 2, lbY = H / 2
    const servers = [
      { x: W - 80, y: 40, label: 'S1' },
      { x: W - 80, y: H / 2, label: 'S2' },
      { x: W - 80, y: H - 40, label: 'S3' },
    ]

    const isS2Fault = frame.faultIdx === 1

    // Draw connections: client → LB
    svg.append('line')
      .attr('x1', clientX + 26).attr('y1', clientY)
      .attr('x2', lbX - 26).attr('y2', lbY)
      .attr('stroke', ACCENT).attr('stroke-width', 1.5)
      .attr('stroke-dasharray', '5,3')
      .attr('opacity', 0.5)

    // LB → servers
    servers.forEach((s, i) => {
      const isFault = frame.faultIdx === i
      svg.append('line')
        .attr('x1', lbX + 26).attr('y1', lbY)
        .attr('x2', s.x - 26).attr('y2', s.y)
        .attr('stroke', isFault ? DANGER : (frame.dotPhase === 'replicate' ? SUCCESS : BORDER))
        .attr('stroke-width', 1.5)
        .attr('stroke-dasharray', isFault ? '4,4' : 'none')
        .attr('opacity', isFault ? 0.4 : 0.6)
    })

    // Replication lag bar
    if (frame.lagOpacity > 0) {
      const lagY = H - 16
      svg.append('rect')
        .attr('x', lbX).attr('y', lagY - 8).attr('width', W - 80 - lbX).attr('height', 10)
        .attr('rx', 3).attr('fill', 'rgba(251,191,36,0.15)').attr('stroke', AMBER).attr('stroke-width', 0.8)
        .attr('opacity', frame.lagOpacity)
      svg.append('text')
        .attr('x', (lbX + (W - 80)) / 2).attr('y', lagY - 1)
        .attr('text-anchor', 'middle').attr('fill', AMBER).attr('font-size', 9)
        .attr('font-family', 'JetBrains Mono, monospace')
        .text('replication lag')
        .attr('opacity', frame.lagOpacity)
    }

    // Draw client
    svg.append('circle')
      .attr('cx', clientX).attr('cy', clientY).attr('r', 26)
      .attr('fill', 'rgba(88,166,255,0.1)').attr('stroke', ACCENT).attr('stroke-width', 1.5)
    svg.append('text')
      .attr('x', clientX).attr('y', clientY + 4)
      .attr('text-anchor', 'middle').attr('fill', ACCENT)
      .attr('font-size', 11).attr('font-family', 'JetBrains Mono, monospace')
      .text('Client')

    // Draw load balancer
    svg.append('rect')
      .attr('x', lbX - 30).attr('y', lbY - 18).attr('width', 60).attr('height', 36)
      .attr('rx', 6).attr('fill', 'rgba(88,166,255,0.08)').attr('stroke', ACCENT).attr('stroke-width', 1.5)
    svg.append('text')
      .attr('x', lbX).attr('y', lbY - 4)
      .attr('text-anchor', 'middle').attr('fill', ACCENT)
      .attr('font-size', 9).attr('font-family', 'JetBrains Mono, monospace')
      .text('Load')
    svg.append('text')
      .attr('x', lbX).attr('y', lbY + 8)
      .attr('text-anchor', 'middle').attr('fill', ACCENT)
      .attr('font-size', 9).attr('font-family', 'JetBrains Mono, monospace')
      .text('Balancer')

    // Draw servers
    servers.forEach((s, i) => {
      const isFault = frame.faultIdx === i
      const isFailing = isS2Fault && step === N_STEPS && i === 1
      const color = isFault ? DANGER : (isFailing ? AMBER : SUCCESS)
      const fillColor = isFault ? 'rgba(248,113,113,0.1)' : 'rgba(63,185,80,0.1)'

      svg.append('rect')
        .attr('x', s.x - 26).attr('y', s.y - 18).attr('width', 52).attr('height', 36)
        .attr('rx', 6).attr('fill', fillColor).attr('stroke', color).attr('stroke-width', 1.5)

      svg.append('text')
        .attr('x', s.x).attr('y', s.y - 4)
        .attr('text-anchor', 'middle').attr('fill', color)
        .attr('font-size', 10).attr('font-family', 'JetBrains Mono, monospace')
        .text(s.label)

      if (isFault) {
        svg.append('text')
          .attr('x', s.x).attr('y', s.y + 8)
          .attr('text-anchor', 'middle').attr('fill', DANGER)
          .attr('font-size', 8).attr('font-family', 'JetBrains Mono, monospace')
          .text('FAULT')
      } else {
        svg.append('text')
          .attr('x', s.x).attr('y', s.y + 8)
          .attr('text-anchor', 'middle').attr('fill', MUTED)
          .attr('font-size', 8).attr('font-family', 'JetBrains Mono, monospace')
          .text(i === 0 ? 'leader' : 'follower')
      }
    })

    // Animated dots for write/replicate phases
    if (frame.dotPhase === 'write') {
      svg.append('circle')
        .attr('cx', clientX + 26).attr('cy', clientY).attr('r', 5)
        .attr('fill', ACCENT).attr('opacity', 0.9)
    } else if (frame.dotPhase === 'replicate') {
      servers.forEach((s) => {
        svg.append('circle')
          .attr('cx', lbX + 26).attr('cy', lbY).attr('r', 4)
          .attr('fill', SUCCESS).attr('opacity', 0.8)
      })
    }

    // Status text
    svg.append('text')
      .attr('x', W / 2).attr('y', H - 4)
      .attr('text-anchor', 'middle').attr('fill', MUTED)
      .attr('font-size', 11).attr('font-family', 'Inter, sans-serif')
      .text(frame.description)

    // Title badge
    svg.append('rect')
      .attr('x', 8).attr('y', 6).attr('width', 140).attr('height', 20)
      .attr('rx', 4).attr('fill', 'rgba(88,166,255,0.1)').attr('stroke', ACCENT).attr('stroke-width', 0.8)
    svg.append('text')
      .attr('x', 78).attr('y', 20)
      .attr('text-anchor', 'middle').attr('fill', ACCENT)
      .attr('font-size', 10).attr('font-family', 'JetBrains Mono, monospace')
      .text(`Step ${step + 1}: ${frame.title}`)

    // Legend
    const legend = [
      { color: SUCCESS, label: 'Healthy' },
      { color: DANGER, label: 'Fault' },
      { color: AMBER, label: 'Lag' },
    ]
    legend.forEach((item, i) => {
      const lx = W - 140 + i * 46
      svg.append('circle').attr('cx', lx).attr('cy', 16).attr('r', 4).attr('fill', item.color)
      svg.append('text').attr('x', lx + 7).attr('y', 20)
        .attr('fill', MUTED).attr('font-size', 9).attr('font-family', 'Inter, sans-serif')
        .text(item.label)
    })
    return () => { d3.select(svgRef.current!).selectAll('*').remove() }
  }, [step])

  return (
    <div className="mt-4 bg-[#0d1117] border border-[#30363d] rounded-xl p-4">
      <div className="mb-2 text-xs text-[#8b949e] font-mono">Ch 1 — Reliability &amp; Scalability: Load balancer + replica fault tolerance</div>
      <svg ref={svgRef} className="w-full" height={220} />
      <VisualizerControls
        step={step}
        maxSteps={N_STEPS}
        isPlaying={isPlaying}
        onStepForward={stepForward}
        onStepBack={stepBack}
        onReset={reset}
        onTogglePlay={togglePlay}
        onSpeedChange={setSpeed}
      />
    </div>
  )
}
