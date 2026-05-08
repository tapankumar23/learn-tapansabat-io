import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../useAnimationLoop'
import { VisualizerControls } from '../VisualizerControls'
import type { VisualizerProps } from '../visualizerRegistry'

type Mode = 'prefix' | 'twoptr'

interface PrefixStep {
  kind: 'prefix'
  arr: number[]
  prefix: number[]
  i: number
  msg: string
}

interface TwoPtrStep {
  kind: 'twoptr'
  arr: number[]
  L: number
  R: number
  sum: number | null
  target: number
  found: boolean
  msg: string
}

type Step = PrefixStep | TwoPtrStep

const ARR_PREFIX = [3, 1, 4, 1, 5, 9, 2, 6]
const ARR_TWOPTR = [-3, -1, 0, 1, 2, 4, 5, 8]
const TARGET = 7

function buildPrefixSteps(): PrefixStep[] {
  const arr = ARR_PREFIX
  const prefix: number[] = [0]
  const steps: PrefixStep[] = []
  steps.push({ kind: 'prefix', arr: arr.slice(), prefix: prefix.slice(), i: -1, msg: 'Build prefix sum array.' })
  for (let i = 0; i < arr.length; i++) {
    prefix.push(prefix[prefix.length - 1] + arr[i])
    steps.push({
      kind: 'prefix',
      arr: arr.slice(), prefix: prefix.slice(), i,
      msg: `prefix[${i + 1}] = prefix[${i}] + arr[${i}] = ${prefix[i]} + ${arr[i]} = ${prefix[i + 1]}`,
    })
  }
  return steps
}

function buildTwoPtrSteps(): TwoPtrStep[] {
  const arr = ARR_TWOPTR
  const steps: TwoPtrStep[] = []
  let L = 0, R = arr.length - 1
  steps.push({ kind: 'twoptr', arr: arr.slice(), L, R, sum: null, target: TARGET, found: false, msg: `Sorted array. Find pair summing to ${TARGET}` })
  while (L < R) {
    const s = arr[L] + arr[R]
    steps.push({ kind: 'twoptr', arr: arr.slice(), L, R, sum: s, target: TARGET, found: false, msg: `arr[${L}]+arr[${R}]=${arr[L]}+${arr[R]}=${s} vs ${TARGET}` })
    if (s === TARGET) {
      steps.push({ kind: 'twoptr', arr: arr.slice(), L, R, sum: s, target: TARGET, found: true, msg: `Found! [${arr[L]}, ${arr[R]}]` })
      break
    } else if (s < TARGET) {
      L++
      steps.push({ kind: 'twoptr', arr: arr.slice(), L, R, sum: s, target: TARGET, found: false, msg: `sum < target, advance L to ${L}` })
    } else {
      R--
      steps.push({ kind: 'twoptr', arr: arr.slice(), L, R, sum: s, target: TARGET, found: false, msg: `sum > target, retreat R to ${R}` })
    }
  }
  if (L >= R) steps.push({ kind: 'twoptr', arr: arr.slice(), L, R, sum: null, target: TARGET, found: false, msg: 'Pointers crossed — no pair found.' })
  return steps
}

const PREFIX_STEPS = buildPrefixSteps()
const TWOPTR_STEPS = buildTwoPtrSteps()

export function ArraysTwoPointersPrefixVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [mode, setMode] = useState<Mode>('prefix')
  const steps: Step[] = mode === 'prefix' ? PREFIX_STEPS : TWOPTR_STEPS
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(steps.length - 1)

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()
    const W = svgRef.current.parentElement?.offsetWidth ?? 600
    const cur = steps[step]
    const arr = cur.arr
    const cellW = Math.min(52, (W - 48) / arr.length)
    const startX = (W - arr.length * cellW) / 2

    if (cur.kind === 'prefix') {
      const rowY = 20
      const prefixY = 72

      // arr row label
      svg.append('text').attr('x', startX - 6).attr('y', rowY + 20).attr('text-anchor', 'end')
        .attr('fill', '#8b949e').attr('font-size', 10).attr('font-family', 'JetBrains Mono').text('arr:')
      svg.append('text').attr('x', startX - 6).attr('y', prefixY + 20).attr('text-anchor', 'end')
        .attr('fill', '#f59e0b').attr('font-size', 10).attr('font-family', 'JetBrains Mono').text('pfx:')

      arr.forEach((v, ix) => {
        const isActive = cur.i === ix
        const x = startX + ix * cellW
        svg.append('rect').attr('x', x + 2).attr('y', rowY).attr('width', cellW - 4).attr('height', 30)
          .attr('rx', 4).attr('fill', isActive ? 'rgba(245,158,11,0.3)' : '#161b22')
          .attr('stroke', isActive ? '#f59e0b' : '#30363d').attr('stroke-width', isActive ? 2 : 1)
        svg.append('text').attr('x', x + cellW / 2).attr('y', rowY + 20).attr('text-anchor', 'middle')
          .attr('fill', isActive ? '#f59e0b' : '#e6edf3').attr('font-size', 12).attr('font-family', 'JetBrains Mono').text(v)
      })

      // prefix row (length = arr.length + 1)
      cur.prefix.forEach((pv, ix) => {
        const x = startX + ix * cellW
        const isBuilt = ix <= (cur.i + 1)
        svg.append('rect').attr('x', x + 2).attr('y', prefixY).attr('width', cellW - 4).attr('height', 30)
          .attr('rx', 4).attr('fill', isBuilt ? 'rgba(245,158,11,0.15)' : '#161b22')
          .attr('stroke', isBuilt ? '#f59e0b' : '#30363d').attr('stroke-width', isBuilt ? 1.5 : 1)
        svg.append('text').attr('x', x + cellW / 2).attr('y', prefixY + 20).attr('text-anchor', 'middle')
          .attr('fill', isBuilt ? '#f59e0b' : '#8b949e').attr('font-size', 11).attr('font-family', 'JetBrains Mono').text(pv)
      })

      svg.append('text').attr('x', W / 2).attr('y', 118).attr('text-anchor', 'middle')
        .attr('fill', '#8b949e').attr('font-size', 11).attr('font-family', 'JetBrains Mono').text(cur.msg)
    } else {
      // Two pointer
      const rowY = 30
      arr.forEach((v, ix) => {
        const x = startX + ix * cellW
        const isL = ix === cur.L
        const isR = ix === cur.R
        const fill = cur.found && (isL || isR) ? 'rgba(74,222,128,0.25)' : isL ? 'rgba(88,166,255,0.2)' : isR ? 'rgba(248,113,113,0.2)' : '#161b22'
        const stroke = cur.found && (isL || isR) ? '#4ade80' : isL ? '#58a6ff' : isR ? '#f87171' : '#30363d'
        svg.append('rect').attr('x', x + 2).attr('y', rowY).attr('width', cellW - 4).attr('height', 32)
          .attr('rx', 4).attr('fill', fill).attr('stroke', stroke).attr('stroke-width', (isL || isR) ? 2 : 1)
        svg.append('text').attr('x', x + cellW / 2).attr('y', rowY + 21).attr('text-anchor', 'middle')
          .attr('fill', cur.found && (isL || isR) ? '#4ade80' : isL ? '#58a6ff' : isR ? '#f87171' : '#e6edf3')
          .attr('font-size', 12).attr('font-family', 'JetBrains Mono').text(v)
      })

      // pointer labels
      const lx = startX + cur.L * cellW + cellW / 2
      const rx = startX + cur.R * cellW + cellW / 2
      svg.append('text').attr('x', lx).attr('y', rowY - 8).attr('text-anchor', 'middle')
        .attr('fill', '#58a6ff').attr('font-size', 11).attr('font-family', 'JetBrains Mono').attr('font-weight', '700').text('L')
      svg.append('text').attr('x', rx).attr('y', rowY - 8).attr('text-anchor', 'middle')
        .attr('fill', '#f87171').attr('font-size', 11).attr('font-family', 'JetBrains Mono').attr('font-weight', '700').text('R')

      svg.append('text').attr('x', W / 2).attr('y', 84).attr('text-anchor', 'middle')
        .attr('fill', cur.found ? '#4ade80' : '#8b949e').attr('font-size', 11).attr('font-family', 'JetBrains Mono')
        .text(cur.msg)
    }
  }, [step, mode])

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <div className="flex gap-2 mb-3">
        <button onClick={() => { setMode('prefix'); reset() }} className={`px-3 py-1 text-xs rounded border transition-colors ${mode === 'prefix' ? 'border-amber-400 text-amber-400 bg-amber-400/10' : 'border-border text-muted hover:border-accent'}`}>Prefix Sum</button>
        <button onClick={() => { setMode('twoptr'); reset() }} className={`px-3 py-1 text-xs rounded border transition-colors ${mode === 'twoptr' ? 'border-accent text-accent bg-accent/10' : 'border-border text-muted hover:border-accent'}`}>Two Pointers</button>
      </div>
      <svg ref={svgRef} className="w-full" height={130} />
      <VisualizerControls step={step} maxSteps={steps.length - 1} isPlaying={isPlaying} onStepForward={stepForward} onStepBack={stepBack} onReset={reset} onTogglePlay={togglePlay} onSpeedChange={setSpeed} />
    </div>
  )
}
