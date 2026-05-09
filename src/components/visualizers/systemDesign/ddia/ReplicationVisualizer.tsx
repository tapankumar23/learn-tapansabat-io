import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../../useAnimationLoop'
import { VisualizerControls } from '../../VisualizerControls'
import type { VisualizerProps } from '../../visualizerRegistry'

// Steps animate leader/follower replication with lag visualization
// 0 - initial: leader + 2 followers, all in sync (lag = 0)
// 1 - client writes to leader (write accepted)
// 2 - leader sends replication log to followers (async lag begins)
// 3 - follower 1 catches up (sync), follower 2 still lagging
// 4 - leader fails, follower 1 promoted to new leader (failover)
// 5 - follower 2 catches up with new leader

const N_STEPS = 5

interface ReplicationFrame {
  title: string
  description: string
  leaderFault: boolean
  newLeaderIdx: number  // -1 = no promotion
  lag: number[]         // lag in logical ticks per follower
  writeInFlight: boolean
  replicateInFlight: boolean[]
}

const FRAMES: ReplicationFrame[] = [
  { title: 'Steady State', description: 'Leader + 2 followers. All replicas in sync (replication lag = 0).', leaderFault: false, newLeaderIdx: -1, lag: [0, 0], writeInFlight: false, replicateInFlight: [false, false] },
  { title: 'Client Write', description: 'Client writes to leader. Leader appends to replication log.', leaderFault: false, newLeaderIdx: -1, lag: [2, 4], writeInFlight: true, replicateInFlight: [false, false] },
  { title: 'Async Replication', description: 'Leader ships log entries to followers. F2 has higher lag (slow network).', leaderFault: false, newLeaderIdx: -1, lag: [1, 3], writeInFlight: false, replicateInFlight: [true, true] },
  { title: 'Partial Sync', description: 'F1 caught up. F2 still 2 ticks behind. Reads from F2 may be stale.', leaderFault: false, newLeaderIdx: -1, lag: [0, 2], writeInFlight: false, replicateInFlight: [false, false] },
  { title: 'Leader Failover', description: 'Leader fails! F1 (most up-to-date) elected as new leader. F2 resyncs.', leaderFault: true, newLeaderIdx: 0, lag: [0, 1], writeInFlight: false, replicateInFlight: [false, true] },
  { title: 'Recovery', description: 'New leader (F1) operational. F2 caught up. Cluster fully recovered.', leaderFault: false, newLeaderIdx: 0, lag: [0, 0], writeInFlight: false, replicateInFlight: [false, false] },
]

function lagColor(lag: number): string {
  if (lag === 0) return '#3fb950'
  if (lag <= 1) return '#fbbf24'
  return '#f87171'
}

export function ReplicationVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(N_STEPS)

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const W = svgRef.current.parentElement?.offsetWidth ?? 560
    const H = 240
    const frame = FRAMES[step] ?? FRAMES[0]

    const ACCENT = '#58a6ff'
    const GREEN = '#3fb950'
    const DANGER = '#f87171'
    const MUTED = '#8b949e'
    const AMBER = '#fbbf24'
    const VIOLET = '#a78bfa'

    // Layout
    const leaderX = W / 2, leaderY = 45
    const followers = [
      { x: W / 4, y: 150, label: 'F1' },
      { x: 3 * W / 4, y: 150, label: 'F2' },
    ]

    // Client
    const clientX = 30, clientY = leaderY
    svg.append('circle').attr('cx', clientX).attr('cy', clientY).attr('r', 20)
      .attr('fill', 'rgba(88,166,255,0.1)').attr('stroke', ACCENT).attr('stroke-width', 1.5)
    svg.append('text').attr('x', clientX).attr('y', clientY + 4)
      .attr('text-anchor', 'middle').attr('fill', ACCENT)
      .attr('font-size', 9).attr('font-family', 'JetBrains Mono, monospace')
      .text('Client')

    // Client → Leader write arrow
    if (frame.writeInFlight) {
      svg.append('line').attr('x1', clientX + 20).attr('y1', clientY)
        .attr('x2', leaderX - 38).attr('y2', leaderY)
        .attr('stroke', AMBER).attr('stroke-width', 2).attr('stroke-dasharray', '5,3')
        .attr('marker-end', 'url(#replarr)')
      svg.append('text').attr('x', (clientX + 20 + leaderX - 38) / 2).attr('y', leaderY - 8)
        .attr('text-anchor', 'middle').attr('fill', AMBER).attr('font-size', 9).attr('font-family', 'JetBrains Mono, monospace')
        .text('WRITE')
    }

    // Leader
    const leaderFault = frame.leaderFault
    const isNewLeader = !leaderFault && frame.newLeaderIdx === -1 && !frame.leaderFault
    const leaderColor = leaderFault ? DANGER : (frame.newLeaderIdx >= 0 ? MUTED : ACCENT)
    svg.append('rect').attr('x', leaderX - 38).attr('y', leaderY - 20).attr('width', 76).attr('height', 40)
      .attr('rx', 6)
      .attr('fill', leaderFault ? 'rgba(248,113,113,0.12)' : (frame.newLeaderIdx >= 0 ? 'rgba(139,148,158,0.08)' : 'rgba(88,166,255,0.1)'))
      .attr('stroke', leaderColor).attr('stroke-width', 1.5)
    svg.append('text').attr('x', leaderX).attr('y', leaderY - 4)
      .attr('text-anchor', 'middle').attr('fill', leaderColor)
      .attr('font-size', 10).attr('font-family', 'JetBrains Mono, monospace')
      .text(leaderFault ? 'LEADER ✕' : (frame.newLeaderIdx >= 0 ? 'Old Leader' : 'Leader'))
    if (!leaderFault) {
      svg.append('text').attr('x', leaderX).attr('y', leaderY + 10)
        .attr('text-anchor', 'middle').attr('fill', MUTED)
        .attr('font-size', 8).attr('font-family', 'JetBrains Mono, monospace')
        .text('repl log ↓')
    }

    // Replication arrows + followers
    followers.forEach((f, i) => {
      const lag = frame.lag[i]
      const lc = lagColor(lag)
      const isNewLdr = frame.newLeaderIdx === i
      const followerColor = isNewLdr ? VIOLET : lc

      // Replication line
      svg.append('line').attr('x1', leaderX).attr('y1', leaderY + 20)
        .attr('x2', f.x).attr('y2', f.y - 20)
        .attr('stroke', frame.replicateInFlight[i] ? ACCENT : MUTED)
        .attr('stroke-width', frame.replicateInFlight[i] ? 2 : 1)
        .attr('stroke-dasharray', frame.leaderFault ? '4,4' : 'none')
        .attr('opacity', frame.leaderFault ? 0.3 : 0.6)

      if (frame.replicateInFlight[i]) {
        svg.append('text').attr('x', (leaderX + f.x) / 2 + (i === 0 ? -20 : 20)).attr('y', (leaderY + f.y) / 2)
          .attr('text-anchor', 'middle').attr('fill', ACCENT).attr('font-size', 8).attr('font-family', 'JetBrains Mono, monospace')
          .text('repl →')
      }

      // Follower box
      svg.append('circle').attr('cx', f.x).attr('cy', f.y).attr('r', 26)
        .attr('fill', `${followerColor}18`)
        .attr('stroke', followerColor).attr('stroke-width', isNewLdr ? 2.5 : 1.5)
      svg.append('text').attr('x', f.x).attr('y', f.y - 4)
        .attr('text-anchor', 'middle').attr('fill', followerColor)
        .attr('font-size', 10).attr('font-family', 'JetBrains Mono, monospace')
        .text(isNewLdr ? `${f.label}★` : f.label)
      svg.append('text').attr('x', f.x).attr('y', f.y + 10)
        .attr('text-anchor', 'middle').attr('fill', followerColor)
        .attr('font-size', 8).attr('font-family', 'JetBrains Mono, monospace')
        .text(isNewLdr ? 'NEW LEADER' : (lag === 0 ? 'in sync' : `lag: ${lag}`))

      // Lag bar below follower
      const barW = 70, barX = f.x - barW / 2, barY = f.y + 32
      svg.append('rect').attr('x', barX).attr('y', barY).attr('width', barW).attr('height', 8)
        .attr('rx', 3).attr('fill', 'rgba(255,255,255,0.05)').attr('stroke', MUTED).attr('stroke-width', 0.5)
      if (lag > 0) {
        svg.append('rect').attr('x', barX).attr('y', barY).attr('width', barW * Math.min(lag / 4, 1)).attr('height', 8)
          .attr('rx', 3).attr('fill', lc).attr('opacity', 0.7)
      }
      svg.append('text').attr('x', f.x).attr('y', barY + 18)
        .attr('text-anchor', 'middle').attr('fill', MUTED).attr('font-size', 8)
        .text('replication lag')
    })

    // Arrow defs
    const defs = svg.append('defs')
    const marker = defs.append('marker')
      .attr('id', 'replarr').attr('markerWidth', 7).attr('markerHeight', 7)
      .attr('refX', 5).attr('refY', 3).attr('orient', 'auto')
    marker.append('polygon').attr('points', '0 0,5 3,0 6').attr('fill', AMBER)

    // Step badge
    svg.append('text').attr('x', W / 2).attr('y', H - 6)
      .attr('text-anchor', 'middle').attr('fill', MUTED).attr('font-size', 10)
      .text(frame.description)

    svg.append('rect').attr('x', 8).attr('y', 6).attr('width', 160).attr('height', 20)
      .attr('rx', 4).attr('fill', 'rgba(88,166,255,0.08)').attr('stroke', ACCENT).attr('stroke-width', 0.8)
    svg.append('text').attr('x', 88).attr('y', 20)
      .attr('text-anchor', 'middle').attr('fill', ACCENT)
      .attr('font-size', 10).attr('font-family', 'JetBrains Mono, monospace')
      .text(`Step ${step + 1}: ${frame.title}`)
  }, [step])

  return (
    <div className="mt-4 bg-[#0d1117] border border-[#30363d] rounded-xl p-4">
      <div className="mb-2 text-xs text-[#8b949e] font-mono">Ch 4 — Replication: Leader/follower with animated lag &amp; failover</div>
      <svg ref={svgRef} className="w-full" height={240} />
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
