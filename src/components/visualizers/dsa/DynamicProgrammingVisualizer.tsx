import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../useAnimationLoop'
import { VisualizerControls } from '../VisualizerControls'
import type { VisualizerProps } from '../visualizerRegistry'

type PatternKey = 'knapsack' | 'lcs' | 'coin' | 'lis'

interface DPStep {
  i: number
  j: number
  val: number | string
  rec: string
  table: (number | string)[][]
  opt: number | string
  is1D: boolean
}

interface PatternResult {
  steps: DPStep[]
  rowLabels: string[]
  colLabels: (string | number)[]
  is1D: boolean
}

function buildKnapsack(): PatternResult {
  const weights = [2, 3, 4, 5]
  const values = [3, 4, 5, 6]
  const cap = 8
  const n = weights.length
  const dp = Array.from({ length: n + 1 }, () => new Array<number>(cap + 1).fill(0))
  const steps: DPStep[] = []

  for (let i = 1; i <= n; i++) {
    for (let c = 0; c <= cap; c++) {
      dp[i][c] = dp[i - 1][c]
      let rec = `skip: dp[${i-1}][${c}]=${dp[i-1][c]}`
      if (weights[i - 1] <= c) {
        const take = dp[i - 1][c - weights[i - 1]] + values[i - 1]
        if (take > dp[i][c]) { dp[i][c] = take; rec += `, take:${take}` }
        else rec += `, take:${take}(skip better)`
      }
      steps.push({ i, j: c, val: dp[i][c], rec, table: dp.map(r => r.slice()), opt: dp[i][cap], is1D: false })
    }
  }

  return {
    steps,
    rowLabels: ['i=0', ...weights.map((w, k) => `item${k + 1}(w=${w})`)],
    colLabels: Array.from({ length: cap + 1 }, (_, i) => i),
    is1D: false
  }
}

function buildLCS(): PatternResult {
  const s1 = 'ABCBDAB'
  const s2 = 'BDCAB'
  const m = s1.length
  const n = s2.length
  const dp = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0))
  const steps: DPStep[] = []

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      let rec: string
      if (s1[i - 1] === s2[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1
        rec = `${s1[i-1]}==${s2[j-1]}: dp[${i-1}][${j-1}]+1=${dp[i][j]}`
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1])
        rec = `max(dp[${i-1}][${j}]=${dp[i-1][j]}, dp[${i}][${j-1}]=${dp[i][j-1]})=${dp[i][j]}`
      }
      steps.push({ i, j, val: dp[i][j], rec, table: dp.map(r => r.slice()), opt: dp[m][n], is1D: false })
    }
  }

  return {
    steps,
    rowLabels: ['-', ...s1.split('')],
    colLabels: ['-', ...s2.split('')],
    is1D: false
  }
}

function buildCoin(): PatternResult {
  const coins = [1, 3, 4]
  const amount = 7
  const INF = amount + 1
  const dp = new Array<number>(amount + 1).fill(INF)
  dp[0] = 0
  const steps: DPStep[] = []

  for (let i = 1; i <= amount; i++) {
    let rec = ''
    for (const c of coins) {
      if (c <= i && dp[i - c] + 1 < dp[i]) {
        dp[i] = dp[i - c] + 1
        rec = `coin=${c}: dp[${i-c}]+1=${dp[i]}`
      }
    }
    if (!rec) rec = 'no improvement'
    const displayDp = dp.map(v => v >= INF ? 'INF' : v)
    steps.push({ i, j: -1, val: dp[i] >= INF ? 'INF' : dp[i], rec, table: [displayDp], opt: dp[amount] >= INF ? -1 : dp[amount], is1D: true })
  }

  return {
    steps,
    rowLabels: ['dp'],
    colLabels: Array.from({ length: amount + 1 }, (_, i) => i),
    is1D: true
  }
}

function buildLIS(): PatternResult {
  const arr = [10, 9, 2, 5, 3, 7, 101, 18]
  const n = arr.length
  const dp = new Array<number>(n).fill(1)
  const steps: DPStep[] = []

  for (let i = 1; i < n; i++) {
    for (let j = 0; j < i; j++) {
      if (arr[j] < arr[i] && dp[j] + 1 > dp[i]) {
        dp[i] = dp[j] + 1
      }
    }
    const rec = `dp[${i}]=max(1,max dp[j]+1 for j<${i} where arr[j]<${arr[i]})=${dp[i]}`
    steps.push({ i: 0, j: i, val: dp[i], rec, table: [dp.slice()], opt: Math.max(...dp), is1D: true })
  }

  return {
    steps,
    rowLabels: ['dp'],
    colLabels: arr.map(v => v),
    is1D: true
  }
}

const PATTERNS: Record<PatternKey, { label: string; build: () => PatternResult }> = {
  knapsack: { label: '0/1 Knapsack', build: buildKnapsack },
  lcs: { label: 'LCS', build: buildLCS },
  coin: { label: 'Coin Change', build: buildCoin },
  lis: { label: 'LIS', build: buildLIS },
}

const PATTERN_KEYS: PatternKey[] = ['knapsack', 'lcs', 'coin', 'lis']

export function DynamicProgrammingVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [pattern, setPattern] = useState<PatternKey>('knapsack')

  const patternResult = PATTERNS[pattern].build()
  const steps = patternResult.steps

  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(steps.length - 1)

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const W = svgRef.current.parentElement?.offsetWidth ?? 600
    const H = 170
    const cur = steps[step]
    const { rowLabels, colLabels, is1D } = patternResult

    const cellW = Math.min(36, (W - 80) / colLabels.length)
    const cellH = 22
    const startX = 72
    const startY = 20

    svg.append('text').attr('x', 4).attr('y', startY - 6).attr('fill', '#8b949e').attr('font-size', 9).attr('font-family', 'JetBrains Mono,monospace').text('dp table')

    colLabels.forEach((cl, ci) => {
      svg.append('text').attr('x', startX + ci * cellW + cellW / 2).attr('y', startY - 4)
        .attr('text-anchor', 'middle').attr('fill', '#8b949e').attr('font-size', 8).attr('font-family', 'JetBrains Mono,monospace').text(cl)
    })

    const tableData = cur.table
    const rowCount = tableData.length

    tableData.forEach((row, ri) => {
      svg.append('text').attr('x', startX - 4).attr('y', startY + ri * cellH + cellH / 2 + 4)
        .attr('text-anchor', 'end').attr('fill', '#8b949e').attr('font-size', 7).attr('font-family', 'JetBrains Mono,monospace')
        .text((rowLabels[ri] ?? '').length > 10 ? (rowLabels[ri] ?? '').slice(0, 10) : (rowLabels[ri] ?? ''))

      row.forEach((val, ci) => {
        const x = startX + ci * cellW
        const y = startY + ri * cellH
        const isActive = is1D
          ? (cur.j === -1 ? ci === cur.i : ci === cur.j)
          : (ri === cur.i && ci === cur.j)
        const isDone = !isActive && (is1D
          ? (ci < (cur.j === -1 ? cur.i : cur.j) && val !== 'INF' && val !== 0)
          : (ri < cur.i || (ri === cur.i && ci < cur.j)))

        let fill = '#161b22'
        let stroke = '#30363d'
        let textFill = '#8b949e'

        if (isActive) { fill = 'rgba(56,189,248,0.18)'; stroke = '#38bdf8'; textFill = '#38bdf8' }
        else if (isDone && val !== 0 && val !== 'INF') { fill = 'rgba(56,189,248,0.06)'; textFill = '#e6edf3' }

        svg.append('rect').attr('x', x).attr('y', y).attr('width', cellW - 2).attr('height', cellH - 2)
          .attr('rx', 2).attr('fill', fill).attr('stroke', stroke)
        svg.append('text').attr('x', x + (cellW - 2) / 2).attr('y', y + (cellH - 2) / 2 + 4)
          .attr('text-anchor', 'middle').attr('fill', textFill).attr('font-size', 8).attr('font-family', 'JetBrains Mono,monospace')
          .text(String(val))
      })
    })

    const tableH = startY + rowCount * cellH + 4
    svg.append('text').attr('x', 4).attr('y', tableH + 14).attr('fill', '#8b949e').attr('font-size', 9).text('rec:')
    svg.append('text').attr('x', 32).attr('y', tableH + 14).attr('fill', '#f59e0b').attr('font-size', 9).attr('font-family', 'JetBrains Mono,monospace')
      .text(cur.rec.length > 72 ? cur.rec.slice(0, 72) + '...' : cur.rec)

    svg.append('text').attr('x', 4).attr('y', tableH + 28).attr('fill', '#8b949e').attr('font-size', 9).text('opt:')
    svg.append('text').attr('x', 32).attr('y', tableH + 28).attr('fill', '#4ade80').attr('font-size', 9).attr('font-family', 'JetBrains Mono,monospace').text(String(cur.opt))
  }, [step, pattern])

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <div className="flex gap-2 mb-4 flex-wrap">
        {PATTERN_KEYS.map(k => (
          <button key={k} onClick={() => { setPattern(k); reset() }}
            className={`px-3 py-1 text-xs rounded border transition-colors ${pattern === k ? 'border-accent text-accent bg-accent/10' : 'border-border text-muted hover:border-accent'}`}>
            {PATTERNS[k].label}
          </button>
        ))}
      </div>
      <svg ref={svgRef} className="w-full" height={170} />
      <VisualizerControls step={step} maxSteps={steps.length - 1} isPlaying={isPlaying} onStepForward={stepForward} onStepBack={stepBack} onReset={reset} onTogglePlay={togglePlay} onSpeedChange={setSpeed} />
    </div>
  )
}
