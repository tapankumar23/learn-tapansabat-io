import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../../useAnimationLoop'
import { VisualizerControls } from '../../VisualizerControls'
import type { VisualizerProps } from '../../visualizerRegistry'

// Steps animate isolation level anomaly diagrams
// Modes: dirty-read, non-repeatable-read, phantom-read, serializable
// Each shows a timeline of 2 concurrent transactions

const N_STEPS = 4

type AnomalyMode = 'dirty-read' | 'non-repeatable' | 'phantom' | 'serializable'

interface TxOp {
  tx: 'A' | 'B'
  time: number
  label: string
  isAnomaly?: boolean
  isFixed?: boolean
}

const SCENARIOS: Record<AnomalyMode, { title: string; description: string; ops: TxOp[]; isolation: string }> = {
  'dirty-read': {
    title: 'Dirty Read',
    isolation: 'Read Uncommitted',
    description: 'Tx B reads Tx A\'s uncommitted write. If A aborts, B saw garbage data.',
    ops: [
      { tx: 'A', time: 0, label: 'BEGIN' },
      { tx: 'B', time: 1, label: 'BEGIN' },
      { tx: 'A', time: 2, label: 'WRITE x=50' },
      { tx: 'B', time: 3, label: 'READ x=50 ← dirty!', isAnomaly: true },
      { tx: 'A', time: 4, label: 'ROLLBACK' },
      { tx: 'B', time: 5, label: 'COMMIT (saw ghost data)' },
    ],
  },
  'non-repeatable': {
    title: 'Non-Repeatable Read',
    isolation: 'Read Committed',
    description: 'Tx B reads x twice. Between reads, Tx A updates and commits. B sees different values.',
    ops: [
      { tx: 'B', time: 0, label: 'BEGIN' },
      { tx: 'B', time: 1, label: 'READ x=10' },
      { tx: 'A', time: 2, label: 'UPDATE x=20; COMMIT' },
      { tx: 'B', time: 3, label: 'READ x=20 ← changed!', isAnomaly: true },
      { tx: 'B', time: 4, label: 'COMMIT' },
    ],
  },
  'phantom': {
    title: 'Phantom Read',
    isolation: 'Repeatable Read',
    description: 'Tx B counts rows twice. A inserts a new row between counts. B sees a "phantom".',
    ops: [
      { tx: 'B', time: 0, label: 'BEGIN' },
      { tx: 'B', time: 1, label: 'COUNT(*) = 5' },
      { tx: 'A', time: 2, label: 'INSERT row; COMMIT' },
      { tx: 'B', time: 3, label: 'COUNT(*) = 6 ← phantom!', isAnomaly: true },
      { tx: 'B', time: 4, label: 'COMMIT' },
    ],
  },
  'serializable': {
    title: 'Serializable (Safe)',
    isolation: 'Serializable',
    description: 'Tx B blocked until A commits. No anomalies possible — full isolation.',
    ops: [
      { tx: 'A', time: 0, label: 'BEGIN' },
      { tx: 'B', time: 0, label: 'BEGIN' },
      { tx: 'A', time: 1, label: 'WRITE x=50; LOCK' },
      { tx: 'B', time: 2, label: '⏸ WAIT (lock held by A)', isFixed: true },
      { tx: 'A', time: 3, label: 'COMMIT; UNLOCK' },
      { tx: 'B', time: 4, label: 'READ x=50 ← correct', isFixed: true },
      { tx: 'B', time: 5, label: 'COMMIT' },
    ],
  },
}

const ISOLATION_LEVELS: { level: string; prevents: string[]; color: string }[] = [
  { level: 'Read Uncommitted', prevents: [], color: '#f87171' },
  { level: 'Read Committed', prevents: ['Dirty Read'], color: '#fbbf24' },
  { level: 'Repeatable Read', prevents: ['Dirty Read', 'Non-Repeatable Read'], color: '#fb923c' },
  { level: 'Serializable', prevents: ['Dirty Read', 'Non-Repeatable Read', 'Phantom Read'], color: '#3fb950' },
]

export function TransactionsVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [mode, setMode] = useState<AnomalyMode>('dirty-read')
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(N_STEPS)

  const scenario = SCENARIOS[mode]
  const visibleOps = scenario.ops.slice(0, step + 2)

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const W = svgRef.current.parentElement?.offsetWidth ?? 560
    const H = 220

    const ACCENT = '#f59e0b'
    const VIOLET = '#a78bfa'
    const DANGER = '#f87171'
    const GREEN = '#3fb950'
    const MUTED = '#8b949e'
    const BORDER = '#30363d'

    const txAX = 80, txBX = W - 80
    const timelineTop = 30, rowH = 28

    // Timeline header
    svg.append('text').attr('x', txAX).attr('y', 20).attr('text-anchor', 'middle')
      .attr('fill', ACCENT).attr('font-size', 11).attr('font-family', 'JetBrains Mono, monospace')
      .text('Tx A')
    svg.append('text').attr('x', txBX).attr('y', 20).attr('text-anchor', 'middle')
      .attr('fill', VIOLET).attr('font-size', 11).attr('font-family', 'JetBrains Mono, monospace')
      .text('Tx B')

    // Timeline lines
    svg.append('line').attr('x1', txAX).attr('y1', timelineTop).attr('x2', txAX).attr('y2', H - 30)
      .attr('stroke', ACCENT).attr('stroke-width', 1).attr('stroke-dasharray', '3,3').attr('opacity', 0.4)
    svg.append('line').attr('x1', txBX).attr('y1', timelineTop).attr('x2', txBX).attr('y2', H - 30)
      .attr('stroke', VIOLET).attr('stroke-width', 1).attr('stroke-dasharray', '3,3').attr('opacity', 0.4)

    // Time axis
    svg.append('line').attr('x1', txAX).attr('y1', timelineTop).attr('x2', txBX).attr('y2', timelineTop)
      .attr('stroke', BORDER).attr('stroke-width', 1)

    // Operations
    visibleOps.forEach((op, i) => {
      const x = op.tx === 'A' ? txAX : txBX
      const y = timelineTop + (i + 1) * rowH
      const isAnomaly = op.isAnomaly
      const isFixed = op.isFixed
      const opColor = isAnomaly ? DANGER : (isFixed ? GREEN : (op.tx === 'A' ? ACCENT : VIOLET))

      // Horizontal time marker
      svg.append('line').attr('x1', txAX).attr('y1', y).attr('x2', txBX).attr('y2', y)
        .attr('stroke', BORDER).attr('stroke-width', 0.5).attr('stroke-dasharray', '2,4').attr('opacity', 0.4)

      // Op dot
      svg.append('circle').attr('cx', x).attr('cy', y).attr('r', 5)
        .attr('fill', opColor).attr('opacity', 0.9)

      // Op label
      const textX = op.tx === 'A' ? txAX + 10 : txBX - 10
      const anchor = op.tx === 'A' ? 'start' : 'end'
      const maxChars = Math.floor((W / 2 - 100) / 6.5)
      const label = op.label.length > maxChars ? op.label.slice(0, maxChars) + '…' : op.label
      svg.append('text').attr('x', textX).attr('y', y + 4)
        .attr('text-anchor', anchor).attr('fill', opColor)
        .attr('font-size', 9).attr('font-family', 'JetBrains Mono, monospace')
        .text(label)

      if (isAnomaly) {
        svg.append('rect').attr('x', textX - 2).attr('y', y - 9).attr('width', Math.min(label.length * 5.5 + 8, W / 2 - 20)).attr('height', 14)
          .attr('rx', 3).attr('fill', 'rgba(248,113,113,0.15)').attr('stroke', DANGER).attr('stroke-width', 0.8)
          .attr('pointer-events', 'none')
      }
    })

    // Isolation level badge
    const isolColor = mode === 'serializable' ? GREEN : (mode === 'phantom' ? '#fb923c' : (mode === 'non-repeatable' ? '#fbbf24' : DANGER))
    svg.append('rect').attr('x', W / 2 - 70).attr('y', 6).attr('width', 140).attr('height', 18)
      .attr('rx', 4).attr('fill', `${isolColor}18`).attr('stroke', isolColor).attr('stroke-width', 0.8)
    svg.append('text').attr('x', W / 2).attr('y', 18)
      .attr('text-anchor', 'middle').attr('fill', isolColor)
      .attr('font-size', 9).attr('font-family', 'JetBrains Mono, monospace')
      .text(scenario.isolation)
    return () => { d3.select(svgRef.current!).selectAll('*').remove() }
  }, [step, mode])

  const modes: { key: AnomalyMode; label: string }[] = [
    { key: 'dirty-read', label: 'Dirty Read' },
    { key: 'non-repeatable', label: 'Non-Repeatable' },
    { key: 'phantom', label: 'Phantom' },
    { key: 'serializable', label: 'Serializable' },
  ]

  return (
    <div className="mt-4 bg-[#0d1117] border border-[#30363d] rounded-xl p-4">
      <div className="mb-2 text-xs text-[#8b949e] font-mono">Ch 6 — Transactions: Isolation level anomaly diagrams</div>
      <div className="flex flex-wrap gap-2 mb-2">
        {modes.map(m => (
          <button key={m.key} onClick={() => { setMode(m.key); reset() }}
            className={`px-2 py-1 text-xs rounded border transition-colors ${mode === m.key ? 'border-[#f59e0b] text-[#f59e0b] bg-[#f59e0b]/10' : 'border-[#30363d] text-[#8b949e] hover:border-[#f59e0b]'}`}>
            {m.label}
          </button>
        ))}
      </div>
      <div className="mb-2 text-xs text-[#8b949e]">{scenario.description}</div>
      <svg ref={svgRef} className="w-full" height={220} />
      <div className="mt-2 text-xs text-[#8b949e]">
        <span className="font-mono">Isolation levels: </span>
        {ISOLATION_LEVELS.map(il => (
          <span key={il.level} className="mr-3" style={{ color: il.color }}>{il.level}</span>
        ))}
      </div>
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
