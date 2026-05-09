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

interface LeaderboardEntry {
  rank: number
  name: string
  score: number
  delta: number
}

interface LeaderboardStep {
  label: string
  entries: LeaderboardEntry[]
  updatedPlayer: string | null
  operation: string
  description: string
}

const STEPS: LeaderboardStep[] = [
  {
    label: 'Initial Leaderboard (Redis Sorted Set)',
    entries: [
      { rank: 1, name: 'Alice', score: 9800, delta: 0 },
      { rank: 2, name: 'Bob', score: 9500, delta: 0 },
      { rank: 3, name: 'Carol', score: 8900, delta: 0 },
      { rank: 4, name: 'Dave', score: 8200, delta: 0 },
      { rank: 5, name: 'Eve', score: 7800, delta: 0 },
    ],
    updatedPlayer: null, operation: '', description: 'Redis Sorted Set: ZADD key score member. O(log N) insert. ZRANGE for top-K.',
  },
  {
    label: 'ZINCRBY: Eve scores +500',
    entries: [
      { rank: 1, name: 'Alice', score: 9800, delta: 0 },
      { rank: 2, name: 'Bob', score: 9500, delta: 0 },
      { rank: 3, name: 'Carol', score: 8900, delta: 0 },
      { rank: 4, name: 'Dave', score: 8200, delta: 0 },
      { rank: 5, name: 'Eve', score: 8300, delta: 500 },
    ],
    updatedPlayer: 'Eve', operation: 'ZINCRBY lb 500 Eve', description: 'ZINCRBY atomically increments Eve\'s score. O(log N). New score: 8300',
  },
  {
    label: 'Re-rank: Eve overtakes Dave',
    entries: [
      { rank: 1, name: 'Alice', score: 9800, delta: 0 },
      { rank: 2, name: 'Bob', score: 9500, delta: 0 },
      { rank: 3, name: 'Carol', score: 8900, delta: 0 },
      { rank: 4, name: 'Eve', score: 8300, delta: 500 },
      { rank: 5, name: 'Dave', score: 8200, delta: 0 },
    ],
    updatedPlayer: 'Eve', operation: 'ZREVRANK lb Eve → 3', description: 'Sorted set automatically re-orders. Eve is now rank 4. Dave drops to 5.',
  },
  {
    label: 'Bob scores big: +1000',
    entries: [
      { rank: 1, name: 'Bob', score: 10500, delta: 1000 },
      { rank: 2, name: 'Alice', score: 9800, delta: 0 },
      { rank: 3, name: 'Carol', score: 8900, delta: 0 },
      { rank: 4, name: 'Eve', score: 8300, delta: 0 },
      { rank: 5, name: 'Dave', score: 8200, delta: 0 },
    ],
    updatedPlayer: 'Bob', operation: 'ZINCRBY lb 1000 Bob', description: 'Bob jumps to rank 1! ZINCRBY + auto-sort. ZREVRANGE lb 0 4 returns top-5.',
  },
  {
    label: 'ZREVRANGE: Read Top-5',
    entries: [
      { rank: 1, name: 'Bob', score: 10500, delta: 0 },
      { rank: 2, name: 'Alice', score: 9800, delta: 0 },
      { rank: 3, name: 'Carol', score: 8900, delta: 0 },
      { rank: 4, name: 'Eve', score: 8300, delta: 0 },
      { rank: 5, name: 'Dave', score: 8200, delta: 0 },
    ],
    updatedPlayer: null, operation: 'ZREVRANGE lb 0 4 WITHSCORES', description: 'O(log N + K) to retrieve top-K. Supports millions of players with millisecond latency.',
  },
]

const RANK_COLORS = [WARN, MUTED, MUTED, ACCENT, MUTED]

function drawLeaderboard(
  svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
  W: number,
  step: LeaderboardStep,
) {
  svg.selectAll('*').remove()
  const H = 200

  // Operation pill
  if (step.operation) {
    svg.append('rect').attr('x', 10).attr('y', 6).attr('width', W * 0.6).attr('height', 18).attr('rx', 4)
      .attr('fill', 'rgba(88,166,255,0.1)').attr('stroke', ACCENT).attr('stroke-width', 0.8)
    svg.append('text').attr('x', 18).attr('y', 18)
      .attr('fill', ACCENT).attr('font-size', 9).attr('font-family', 'monospace').text(`> ${step.operation}`)
  }

  // Leaderboard rows
  const rowH = 30
  const startY = 30

  step.entries.forEach((entry, i) => {
    const ry = startY + i * rowH
    const isUpdated = entry.name === step.updatedPlayer

    // Row bg
    svg.append('rect').attr('x', 10).attr('y', ry).attr('width', W - 20).attr('height', rowH - 2)
      .attr('rx', 4).attr('fill', isUpdated ? 'rgba(88,166,255,0.12)' : i % 2 === 0 ? CARD : '#0d1117')
      .attr('stroke', isUpdated ? ACCENT : 'transparent').attr('stroke-width', 1)

    // Rank badge
    const rankColor = entry.rank === 1 ? WARN : entry.rank === 2 ? '#c0c0c0' : entry.rank === 3 ? '#cd7f32' : MUTED
    svg.append('text').attr('x', 28).attr('y', ry + 19).attr('text-anchor', 'middle')
      .attr('fill', rankColor).attr('font-size', 11).attr('font-weight', entry.rank <= 3 ? '700' : '400').text(`#${entry.rank}`)

    // Name
    svg.append('text').attr('x', 50).attr('y', ry + 19)
      .attr('fill', isUpdated ? ACCENT : TEXT).attr('font-size', 11).attr('font-weight', isUpdated ? '700' : '400').text(entry.name)

    // Score bar
    const barX = W * 0.38
    const barMaxW = W * 0.38
    const maxScore = 11000
    const barW = (entry.score / maxScore) * barMaxW
    svg.append('rect').attr('x', barX).attr('y', ry + 8).attr('width', barMaxW).attr('height', 14).attr('rx', 3)
      .attr('fill', BORDER).attr('fill-opacity', 0.4)
    svg.append('rect').attr('x', barX).attr('y', ry + 8).attr('width', barW).attr('height', 14).attr('rx', 3)
      .attr('fill', isUpdated ? ACCENT : rankColor).attr('fill-opacity', 0.6)

    // Score value
    svg.append('text').attr('x', barX + barMaxW + 8).attr('y', ry + 19)
      .attr('fill', isUpdated ? ACCENT : MUTED).attr('font-size', 10).attr('font-family', 'monospace').text(entry.score.toLocaleString())

    // Delta
    if (entry.delta > 0) {
      svg.append('text').attr('x', W - 12).attr('y', ry + 19).attr('text-anchor', 'end')
        .attr('fill', SUCCESS).attr('font-size', 9).attr('font-weight', '700').text(`+${entry.delta}`)
    }
  })
}

export function EmailLeaderboardVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(STEPS.length - 1)

  useEffect(() => {
    if (!svgRef.current) return
    const W = svgRef.current.parentElement?.offsetWidth ?? 600
    const svg = d3.select(svgRef.current).attr('height', 200)
    drawLeaderboard(svg, W, STEPS[step])
  }, [step])

  const cur = STEPS[step]

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <div className="mb-2 text-xs font-mono">
        <span style={{ color: ACCENT }}>{cur.label}</span>
      </div>
      <p className="text-xs mb-2" style={{ color: MUTED }}>{cur.description}</p>
      <svg ref={svgRef} className="w-full" height={200} />
      <VisualizerControls step={step} maxSteps={STEPS.length - 1} isPlaying={isPlaying} onStepForward={stepForward} onStepBack={stepBack} onReset={reset} onTogglePlay={togglePlay} onSpeedChange={setSpeed} />
    </div>
  )
}
