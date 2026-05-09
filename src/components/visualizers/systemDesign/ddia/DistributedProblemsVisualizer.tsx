import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../../useAnimationLoop'
import { VisualizerControls } from '../../VisualizerControls'
import type { VisualizerProps } from '../../visualizerRegistry'
import { COLORS } from './ddiaUtils'

// Steps animate Raft consensus rounds
// 0 - 5 nodes, all followers, no leader
// 1 - Node 1 times out → becomes candidate, sends RequestVote
// 2 - nodes grant votes (majority = 3 of 5)
// 3 - Node 1 becomes leader, sends heartbeats
// 4 - leader fails, new election starts
// 5 - Node 3 wins new election (new term)

const N_STEPS = 5

interface RaftFrame {
  title: string
  description: string
  leader: number       // -1 = no leader
  candidate: number    // -1 = no candidate
  term: number
  votes: number[]      // which nodes voted
  heartbeatFrom: number  // -1 = none
  faultedNode: number    // -1 = no fault
}

const FRAMES: RaftFrame[] = [
  { title: 'Election Timeout', description: 'All nodes start as followers. Election timers running. Node 1 times out first.', leader: -1, candidate: -1, term: 1, votes: [], heartbeatFrom: -1, faultedNode: -1 },
  { title: 'RequestVote', description: 'Node 1 increments term → becomes candidate → broadcasts RequestVote RPC.', leader: -1, candidate: 0, term: 2, votes: [0], heartbeatFrom: -1, faultedNode: -1 },
  { title: 'Votes Granted', description: 'Nodes 2, 3, 4 grant votes. Majority (3/5) reached. Node 1 wins election.', leader: -1, candidate: 0, term: 2, votes: [0, 1, 2, 3], heartbeatFrom: -1, faultedNode: -1 },
  { title: 'Leader Elected', description: 'Node 1 = Leader (Term 2). Sends AppendEntries heartbeats to followers.', leader: 0, candidate: -1, term: 2, votes: [], heartbeatFrom: 0, faultedNode: -1 },
  { title: 'Leader Crash', description: 'Leader (Node 1) crashes! Followers detect missing heartbeats → new election.', leader: -1, candidate: -1, term: 2, votes: [], heartbeatFrom: -1, faultedNode: 0 },
  { title: 'New Leader', description: 'Node 3 wins Term 3 election with votes from Nodes 2,4,5. Cluster recovers.', leader: 2, candidate: -1, term: 3, votes: [1, 2, 3, 4], heartbeatFrom: 2, faultedNode: 0 },
]

const NODE_LABELS = ['N1', 'N2', 'N3', 'N4', 'N5']

export function DistributedProblemsVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(N_STEPS)

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const W = svgRef.current.parentElement?.offsetWidth ?? 560
    const H = 260
    const frame = FRAMES[step] ?? FRAMES[0]

    const ACCENT = COLORS.ACCENT_GREEN
    const AMBER = COLORS.AMBER
    const DANGER = COLORS.DANGER
    const MUTED = COLORS.MUTED
    const BORDER = COLORS.BORDER
    const VIOLET = COLORS.VIOLET
    const BLUE = COLORS.BLUE

    const n = 5
    const cx = W / 2, cy = H / 2 - 20
    const R = Math.min(W, H) * 0.3

    // Node positions (pentagon)
    const positions = Array.from({ length: n }, (_, i) => {
      const angle = (2 * Math.PI / n) * i - Math.PI / 2
      return { x: cx + R * Math.cos(angle), y: cy + R * Math.sin(angle) }
    })

    // Draw edges between all nodes
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        svg.append('line')
          .attr('x1', positions[i].x).attr('y1', positions[i].y)
          .attr('x2', positions[j].x).attr('y2', positions[j].y)
          .attr('stroke', BORDER).attr('stroke-width', 0.8).attr('opacity', 0.4)
      }
    }

    // RequestVote arrows
    if (frame.candidate >= 0 && frame.leader < 0) {
      const from = positions[frame.candidate]
      positions.forEach((to, i) => {
        if (i === frame.candidate) return
        if (frame.faultedNode === i) return
        const dx = to.x - from.x, dy = to.y - from.y, len = Math.sqrt(dx * dx + dy * dy)
        const x1 = from.x + dx / len * 24, y1 = from.y + dy / len * 24
        const x2 = to.x - dx / len * 24, y2 = to.y - dy / len * 24
        svg.append('line').attr('x1', x1).attr('y1', y1).attr('x2', x2).attr('y2', y2)
          .attr('stroke', AMBER).attr('stroke-width', 1.5).attr('stroke-dasharray', '4,3').attr('opacity', 0.7)
      })
    }

    // Heartbeat arrows (from leader)
    if (frame.heartbeatFrom >= 0) {
      const from = positions[frame.heartbeatFrom]
      positions.forEach((to, i) => {
        if (i === frame.heartbeatFrom || i === frame.faultedNode) return
        const dx = to.x - from.x, dy = to.y - from.y, len = Math.sqrt(dx * dx + dy * dy)
        const x1 = from.x + dx / len * 24, y1 = from.y + dy / len * 24
        const x2 = to.x - dx / len * 24, y2 = to.y - dy / len * 24
        svg.append('line').attr('x1', x1).attr('y1', y1).attr('x2', x2).attr('y2', y2)
          .attr('stroke', ACCENT).attr('stroke-width', 1.5).attr('opacity', 0.6)
      })
    }

    // Draw nodes
    positions.forEach((pos, i) => {
      const isLeader = frame.leader === i
      const isCandidate = frame.candidate === i
      const isFaulted = frame.faultedNode === i
      const hasVote = frame.votes.includes(i)

      let color = MUTED
      let fill = 'rgba(139,148,158,0.1)'
      let label = 'follower'

      if (isFaulted) {
        color = DANGER; fill = 'rgba(248,113,113,0.12)'; label = 'CRASHED'
      } else if (isLeader) {
        color = ACCENT; fill = 'rgba(52,211,153,0.15)'; label = 'LEADER'
      } else if (isCandidate) {
        color = AMBER; fill = 'rgba(251,191,36,0.12)'; label = 'candidate'
      } else if (hasVote) {
        color = VIOLET; fill = 'rgba(167,139,250,0.12)'; label = 'voted'
      }

      svg.append('circle').attr('cx', pos.x).attr('cy', pos.y).attr('r', 26)
        .attr('fill', fill).attr('stroke', color)
        .attr('stroke-width', isLeader ? 2.5 : (isCandidate ? 2 : 1.5))
        .attr('stroke-dasharray', isFaulted ? '4,3' : 'none')

      svg.append('text').attr('x', pos.x).attr('y', pos.y - 4)
        .attr('text-anchor', 'middle').attr('fill', color)
        .attr('font-size', 11).attr('font-family', 'JetBrains Mono, monospace')
        .text(NODE_LABELS[i])

      svg.append('text').attr('x', pos.x).attr('y', pos.y + 9)
        .attr('text-anchor', 'middle').attr('fill', color)
        .attr('font-size', 7).attr('font-family', 'JetBrains Mono, monospace')
        .text(label)
    })

    // Term + title
    svg.append('rect').attr('x', 8).attr('y', 6).attr('width', 180).attr('height', 20)
      .attr('rx', 4).attr('fill', 'rgba(52,211,153,0.08)').attr('stroke', ACCENT).attr('stroke-width', 0.8)
    svg.append('text').attr('x', 98).attr('y', 20)
      .attr('text-anchor', 'middle').attr('fill', ACCENT)
      .attr('font-size', 10).attr('font-family', 'JetBrains Mono, monospace')
      .text(`Term ${frame.term} — ${frame.title}`)

    // Description
    svg.append('text').attr('x', W / 2).attr('y', H - 4)
      .attr('text-anchor', 'middle').attr('fill', MUTED).attr('font-size', 10)
      .text(frame.description)

    // Legend
    const legendItems = [
      { color: ACCENT, label: 'Leader' },
      { color: AMBER, label: 'Candidate' },
      { color: VIOLET, label: 'Voted' },
      { color: DANGER, label: 'Crashed' },
    ]
    legendItems.forEach((item, i) => {
      const lx = W - 200 + i * 50
      svg.append('circle').attr('cx', lx).attr('cy', 16).attr('r', 4).attr('fill', item.color)
      svg.append('text').attr('x', lx + 7).attr('y', 20)
        .attr('fill', MUTED).attr('font-size', 8).attr('text-anchor', 'start')
        .text(item.label)
    })
    return () => { d3.select(svgRef.current!).selectAll('*').remove() }
  }, [step])

  return (
    <div className="mt-4 bg-[#0d1117] border border-[#30363d] rounded-xl p-4">
      <div className="mb-2 text-xs text-[#8b949e] font-mono">Ch 7+8 — Distributed Problems: Raft consensus election animated</div>
      <svg ref={svgRef} className="w-full" height={260} />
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
