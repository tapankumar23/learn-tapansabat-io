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

interface LedgerEntry {
  account: string
  debit: number
  credit: number
}

interface LedgerStep {
  label: string
  description: string
  entries: LedgerEntry[]
  balances: Record<string, number>
  highlightRow: number
  status: 'pending' | 'committed' | 'rolled-back' | 'idle'
}

const STEPS: LedgerStep[] = [
  {
    label: 'Initial Balances',
    description: 'Alice: $1000, Bob: $500. Double-entry: every debit has an equal credit.',
    entries: [],
    balances: { Alice: 1000, Bob: 500, Revenue: 0 },
    highlightRow: -1,
    status: 'idle',
  },
  {
    label: 'Transaction: Alice pays Bob $200',
    description: 'BEGIN TRANSACTION — debit Alice $200, credit Bob $200',
    entries: [{ account: 'Alice', debit: 200, credit: 0 }],
    balances: { Alice: 800, Bob: 500, Revenue: 0 },
    highlightRow: 0,
    status: 'pending',
  },
  {
    label: 'Credit Bob $200',
    description: 'Second leg of double-entry: debit Alice $200 = credit Bob $200. Sum of debits = credits.',
    entries: [{ account: 'Alice', debit: 200, credit: 0 }, { account: 'Bob', debit: 0, credit: 200 }],
    balances: { Alice: 800, Bob: 700, Revenue: 0 },
    highlightRow: 1,
    status: 'pending',
  },
  {
    label: 'COMMIT',
    description: 'Transaction committed atomically. Both entries are durable. Balance check: $200 debit = $200 credit ✓',
    entries: [{ account: 'Alice', debit: 200, credit: 0 }, { account: 'Bob', debit: 0, credit: 200 }],
    balances: { Alice: 800, Bob: 700, Revenue: 0 },
    highlightRow: -1,
    status: 'committed',
  },
  {
    label: 'ROLLBACK Example',
    description: 'If error occurs mid-transaction: ROLLBACK restores original state. Atomicity guarantees all-or-nothing.',
    entries: [{ account: 'Alice', debit: 500, credit: 0 }],
    balances: { Alice: 1000, Bob: 700, Revenue: 0 },
    highlightRow: 0,
    status: 'rolled-back',
  },
]

function drawLedger(
  svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
  W: number,
  step: LedgerStep,
) {
  svg.selectAll('*').remove()
  const H = 200

  const statusColor = step.status === 'committed' ? SUCCESS : step.status === 'rolled-back' ? RED : step.status === 'pending' ? WARN : MUTED

  // Status badge
  svg.append('rect').attr('x', W - 110).attr('y', 6).attr('width', 100).attr('height', 20)
    .attr('rx', 4).attr('fill', `${statusColor}22`).attr('stroke', statusColor)
  svg.append('text').attr('x', W - 60).attr('y', 20).attr('text-anchor', 'middle')
    .attr('fill', statusColor).attr('font-size', 10).attr('font-weight', '700').text(step.status.toUpperCase())

  // Balance cards
  const balanceKeys = Object.keys(step.balances)
  const cardW = Math.min(80, (W * 0.45) / balanceKeys.length - 8)
  balanceKeys.forEach((acc, i) => {
    const bx = 16 + i * (cardW + 8)
    const by = 6
    svg.append('rect').attr('x', bx).attr('y', by).attr('width', cardW).attr('height', 42)
      .attr('rx', 6).attr('fill', CARD).attr('stroke', BORDER)
    svg.append('text').attr('x', bx + cardW / 2).attr('y', by + 16).attr('text-anchor', 'middle')
      .attr('fill', MUTED).attr('font-size', 9).text(acc)
    svg.append('text').attr('x', bx + cardW / 2).attr('y', by + 33).attr('text-anchor', 'middle')
      .attr('fill', SUCCESS).attr('font-size', 12).attr('font-weight', '700').text(`$${step.balances[acc]}`)
  })

  // Journal ledger header
  const tY = 60
  const cols = [{ label: 'Account', x: 16 }, { label: 'Debit', x: W * 0.42 }, { label: 'Credit', x: W * 0.62 }, { label: 'Balance', x: W * 0.78 }]

  svg.append('rect').attr('x', 10).attr('y', tY).attr('width', W - 20).attr('height', 20)
    .attr('rx', 0).attr('fill', '#0d1117')
  cols.forEach((c) => {
    svg.append('text').attr('x', c.x).attr('y', tY + 13).attr('fill', MUTED).attr('font-size', 10).attr('font-weight', '600').text(c.label)
  })

  step.entries.forEach((entry, i) => {
    const ry = tY + 22 + i * 26
    const isHl = i === step.highlightRow
    svg.append('rect').attr('x', 10).attr('y', ry - 2).attr('width', W - 20).attr('height', 24)
      .attr('fill', isHl ? `${statusColor}18` : i % 2 === 0 ? '#0d111708' : 'transparent')
      .attr('stroke', isHl ? statusColor : 'none').attr('stroke-width', 1)

    svg.append('text').attr('x', 16).attr('y', ry + 13).attr('fill', TEXT).attr('font-size', 10).text(entry.account)
    svg.append('text').attr('x', W * 0.42).attr('y', ry + 13)
      .attr('fill', entry.debit > 0 ? RED : MUTED).attr('font-size', 10).text(entry.debit > 0 ? `$${entry.debit}` : '—')
    svg.append('text').attr('x', W * 0.62).attr('y', ry + 13)
      .attr('fill', entry.credit > 0 ? SUCCESS : MUTED).attr('font-size', 10).text(entry.credit > 0 ? `$${entry.credit}` : '—')
    svg.append('text').attr('x', W * 0.78).attr('y', ry + 13)
      .attr('fill', TEXT).attr('font-size', 10).text(`$${step.balances[entry.account] ?? 0}`)
  })

  // Double-entry check
  if (step.entries.length >= 2) {
    const totalDebit = step.entries.reduce((a, e) => a + e.debit, 0)
    const totalCredit = step.entries.reduce((a, e) => a + e.credit, 0)
    const balanced = totalDebit === totalCredit
    const checkY = H - 12
    svg.append('text').attr('x', W - 10).attr('y', checkY).attr('text-anchor', 'end')
      .attr('fill', balanced ? SUCCESS : RED).attr('font-size', 9).attr('font-weight', '600')
      .text(`Σ Debit $${totalDebit} ${balanced ? '=' : '≠'} Σ Credit $${totalCredit} ${balanced ? '✓' : '✗'}`)
  }
}

export function FinancialSystemsVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(STEPS.length - 1)

  useEffect(() => {
    if (!svgRef.current) return
    const W = svgRef.current.parentElement?.offsetWidth ?? 600
    const svg = d3.select(svgRef.current).attr('height', 200)
    drawLedger(svg, W, STEPS[step])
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
