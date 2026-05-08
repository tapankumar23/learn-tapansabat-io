import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../useAnimationLoop'
import { VisualizerControls } from '../VisualizerControls'
import type { VisualizerProps } from '../visualizerRegistry'

type SearchMode = 'classic' | 'answer'

interface ClassicStep {
  kind: 'classic'
  lo: number
  hi: number
  mid: number
  action: string
  state: 'init' | 'found' | 'move_lo' | 'move_hi' | 'not_found'
}

interface AnswerStep {
  kind: 'answer'
  lo: number
  hi: number
  cap: number
  action: string
  state: 'init' | 'feasible' | 'infeasible' | 'found'
  bars: number[]
}

type Step = ClassicStep | AnswerStep

const CLASSIC_ARR = [2, 5, 8, 12, 16, 23, 38, 45, 56, 72]
const CLASSIC_TARGET = 23
const SHIP_WEIGHTS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
const SHIP_DAYS = 5

function buildClassicSteps(): ClassicStep[] {
  const arr = CLASSIC_ARR
  const target = CLASSIC_TARGET
  const steps: ClassicStep[] = []
  let lo = 0
  let hi = arr.length - 1
  steps.push({ kind: 'classic', lo, hi, mid: -1, action: `Initialize: lo=0, hi=${arr.length - 1}`, state: 'init' })
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2)
    if (arr[mid] === target) {
      steps.push({ kind: 'classic', lo, hi, mid, action: `arr[${mid}]=${arr[mid]} == target → FOUND at index ${mid}`, state: 'found' })
      break
    } else if (arr[mid] < target) {
      steps.push({ kind: 'classic', lo, hi, mid, action: `arr[${mid}]=${arr[mid]} < ${target} → move lo to ${mid + 1}`, state: 'move_lo' })
      lo = mid + 1
    } else {
      steps.push({ kind: 'classic', lo, hi, mid, action: `arr[${mid}]=${arr[mid]} > ${target} → move hi to ${mid - 1}`, state: 'move_hi' })
      hi = mid - 1
    }
  }
  if (steps[steps.length - 1].state !== 'found') {
    const last = steps[steps.length - 1]
    steps.push({ kind: 'classic', lo, hi, mid: -1, action: `lo > hi: ${target} not found`, state: 'not_found' })
    void last
  }
  return steps
}

function buildAnswerSteps(): AnswerStep[] {
  const weights = SHIP_WEIGHTS
  const D = SHIP_DAYS
  const steps: AnswerStep[] = []
  let lo = Math.max(...weights)
  let hi = weights.reduce((a, b) => a + b, 0)
  steps.push({ kind: 'answer', lo, hi, cap: -1, action: `Initialize: lo=max(w)=${lo}, hi=sum(w)=${hi}`, state: 'init', bars: weights.map(() => 0) })
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2)
    let days = 1
    let cur = 0
    const bars = weights.map(() => 0)
    let dayIdx = 0
    for (let i = 0; i < weights.length; i++) {
      if (cur + weights[i] > mid) { days++; cur = 0; dayIdx++ }
      cur += weights[i]
      bars[i] = dayIdx
    }
    const can = days <= D
    const action = `canShip(${mid})? days=${days} ${can ? '<=' : '>'} ${D} → ${can ? `hi=${mid}` : `lo=${mid + 1}`}`
    steps.push({ kind: 'answer', lo, hi, cap: mid, action, state: can ? 'feasible' : 'infeasible', bars })
    if (can) hi = mid
    else lo = mid + 1
  }
  steps.push({ kind: 'answer', lo, hi, cap: lo, action: `lo == hi = ${lo}: minimum capacity found`, state: 'found', bars: [] })
  return steps
}

const DAY_COLORS = ['#f59e0b', '#4ade80', '#f87171', '#a78bfa', '#38bdf8']

export function BinarySearchVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [mode, setMode] = useState<SearchMode>('classic')

  const classicSteps = buildClassicSteps()
  const answerSteps = buildAnswerSteps()
  const steps: Step[] = mode === 'classic' ? classicSteps : answerSteps

  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(steps.length - 1)

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()
    const W = svgRef.current.parentElement?.offsetWidth ?? 600
    const cur = steps[step]

    if (cur.kind === 'classic') {
      const arr = CLASSIC_ARR
      const cellW = Math.min(52, (W - 48) / arr.length)
      const startX = (W - arr.length * cellW) / 2
      const startY = 35

      arr.forEach((val, i) => {
        const x = startX + i * cellW
        const inRange = i >= cur.lo && i <= cur.hi
        const isMid = i === cur.mid
        let fill = '#161b22'
        let stroke = '#30363d'
        let textFill = '#e6edf3'
        let opacity = inRange ? 1 : 0.35

        if (isMid) {
          if (cur.state === 'found') { fill = 'rgba(74,222,128,0.35)'; stroke = '#4ade80'; textFill = '#4ade80' }
          else { fill = 'rgba(245,158,11,0.35)'; stroke = '#f59e0b'; textFill = '#f59e0b' }
          opacity = 1
        } else if (inRange) {
          fill = 'rgba(245,158,11,0.07)'; stroke = '#f59e0b'
        }

        svg.append('rect').attr('x', x).attr('y', startY).attr('width', cellW - 4).attr('height', 44)
          .attr('rx', 5).attr('fill', fill).attr('stroke', stroke).attr('opacity', opacity)
        svg.append('text').attr('x', x + (cellW - 4) / 2).attr('y', startY + 27).attr('text-anchor', 'middle')
          .attr('fill', textFill).attr('font-size', 12).attr('font-family', 'JetBrains Mono').attr('opacity', opacity).text(val)
        svg.append('text').attr('x', x + (cellW - 4) / 2).attr('y', startY - 8).attr('text-anchor', 'middle')
          .attr('fill', '#8b949e').attr('font-size', 9).text(i)
      })

      if (cur.lo >= 0 && cur.lo < arr.length) {
        const lx = startX + cur.lo * cellW + (cellW - 4) / 2
        svg.append('text').attr('x', lx).attr('y', startY + 60).attr('text-anchor', 'middle')
          .attr('fill', '#4ade80').attr('font-size', 11).attr('font-family', 'JetBrains Mono').attr('font-weight', 'bold').text('lo')
      }
      if (cur.hi >= 0 && cur.hi < arr.length) {
        const hx = startX + cur.hi * cellW + (cellW - 4) / 2
        svg.append('text').attr('x', hx).attr('y', startY + 60).attr('text-anchor', 'middle')
          .attr('fill', '#f87171').attr('font-size', 11).attr('font-family', 'JetBrains Mono').attr('font-weight', 'bold').text('hi')
      }
      if (cur.mid >= 0) {
        const mx = startX + cur.mid * cellW + (cellW - 4) / 2
        svg.append('text').attr('x', mx).attr('y', startY - 18).attr('text-anchor', 'middle')
          .attr('fill', '#f59e0b').attr('font-size', 11).attr('font-family', 'JetBrains Mono').attr('font-weight', 'bold').text('mid')
      }
      svg.append('text').attr('x', W / 2).attr('y', startY + 80).attr('text-anchor', 'middle')
        .attr('fill', '#8b949e').attr('font-size', 11).text(cur.action)
    } else {
      const weights = SHIP_WEIGHTS
      const barW = Math.min(38, (W - 48) / weights.length)
      const startX = (W - weights.length * (barW + 4)) / 2
      const maxH = 70
      const maxW = Math.max(...weights)

      weights.forEach((w, i) => {
        const x = startX + i * (barW + 4)
        const bh = (w / maxW) * maxH
        const dayColor = cur.bars.length > 0 ? DAY_COLORS[cur.bars[i] % DAY_COLORS.length] : '#30363d'
        const hasBars = cur.bars.length > 0

        svg.append('rect').attr('x', x).attr('y', 100 - bh).attr('width', barW).attr('height', bh)
          .attr('rx', 3).attr('fill', hasBars ? `${dayColor}4d` : '#161b22').attr('stroke', hasBars ? dayColor : '#30363d')
        svg.append('text').attr('x', x + barW / 2).attr('y', 115).attr('text-anchor', 'middle')
          .attr('fill', '#8b949e').attr('font-size', 9).attr('font-family', 'JetBrains Mono').text(w)
      })

      if (cur.cap > 0) {
        svg.append('text').attr('x', W / 2).attr('y', 130).attr('text-anchor', 'middle')
          .attr('fill', '#f59e0b').attr('font-size', 12).attr('font-family', 'JetBrains Mono').attr('font-weight', 'bold')
          .text(`Trying capacity = ${cur.cap}`)
      }
      svg.append('text').attr('x', W / 2).attr('y', 148).attr('text-anchor', 'middle')
        .attr('fill', '#8b949e').attr('font-size', 11).text(cur.action)
    }
  }, [step, mode])

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <div className="flex gap-2 mb-4">
        <button onClick={() => { setMode('classic'); reset() }} className={`px-3 py-1 text-xs rounded border transition-colors ${mode === 'classic' ? 'border-accent text-accent bg-accent/10' : 'border-border text-muted hover:border-accent'}`}>Classic Search</button>
        <button onClick={() => { setMode('answer'); reset() }} className={`px-3 py-1 text-xs rounded border transition-colors ${mode === 'answer' ? 'border-accent text-accent bg-accent/10' : 'border-border text-muted hover:border-accent'}`}>Search on Answer</button>
      </div>
      <svg ref={svgRef} className="w-full" height={mode === 'classic' ? 100 : 160} />
      <VisualizerControls step={step} maxSteps={steps.length - 1} isPlaying={isPlaying} onStepForward={stepForward} onStepBack={stepBack} onReset={reset} onTogglePlay={togglePlay} onSpeedChange={setSpeed} />
    </div>
  )
}
