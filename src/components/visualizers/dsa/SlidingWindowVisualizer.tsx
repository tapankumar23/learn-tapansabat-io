import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../useAnimationLoop'
import { VisualizerControls } from '../VisualizerControls'
import type { VisualizerProps } from '../visualizerRegistry'

type WindowMode = 'fixed' | 'variable'

interface Step {
  left: number
  right: number
  highlight: number[]
  action: string
  windowValue: string
}

const DEFAULT_ARR = [3, 1, 2, 6, 4, 5, 8, 2]
const DEFAULT_K = 3

function buildFixedSteps(arr: number[], k: number): Step[] {
  const steps: Step[] = [{ left: 0, right: k - 1, highlight: Array.from({length: k}, (_, i) => i), action: 'Initial window', windowValue: String(arr.slice(0, k).reduce((a, b) => a + b, 0)) }]
  for (let r = k; r < arr.length; r++) {
    const l = r - k + 1
    const highlight = Array.from({length: k}, (_, i) => l + i)
    const sum = arr.slice(l, r + 1).reduce((a, b) => a + b, 0)
    steps.push({ left: l, right: r, highlight, action: `Slide: add arr[${r}]=${arr[r]}, remove arr[${r-k}]=${arr[r-k]}`, windowValue: String(sum) })
  }
  return steps
}

function buildVariableSteps(arr: number[]): Step[] {
  const steps: Step[] = []
  let left = 0
  const freq = new Map<number, number>()
  for (let right = 0; right < arr.length; right++) {
    freq.set(arr[right], (freq.get(arr[right]) ?? 0) + 1)
    steps.push({ left, right, highlight: Array.from({length: right - left + 1}, (_, i) => left + i), action: `right=${right}, left=${left}`, windowValue: String(right - left + 1) })
    while (freq.size > 2) {
      const lv = arr[left]
      freq.set(lv, (freq.get(lv) ?? 1) - 1)
      if (freq.get(lv) === 0) freq.delete(lv)
      left++
    }
  }
  return steps
}

export function SlidingWindowVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [mode, setMode] = useState<WindowMode>('fixed')
  const arr = DEFAULT_ARR
  const steps = mode === 'fixed' ? buildFixedSteps(arr, DEFAULT_K) : buildVariableSteps(arr)
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(steps.length - 1)

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()
    const W = svgRef.current.parentElement?.offsetWidth ?? 600
    const cellW = Math.min(60, (W - 48) / arr.length)
    const startX = (W - arr.length * cellW) / 2
    const startY = 30
    arr.forEach((val, i) => {
      const x = startX + i * cellW
      const cur = steps[step]
      const isHighlighted = cur.highlight.includes(i)
      svg.append('rect').attr('x', x).attr('y', startY).attr('width', cellW - 4).attr('height', 44).attr('rx', 6)
        .attr('fill', isHighlighted ? 'rgba(74,222,128,0.18)' : '#161b22').attr('stroke', isHighlighted ? '#4ade80' : '#30363d')
      svg.append('text').attr('x', x + (cellW - 4) / 2).attr('y', startY + 27).attr('text-anchor', 'middle')
        .attr('fill', isHighlighted ? '#4ade80' : '#e6edf3').attr('font-size', 14).attr('font-family', 'JetBrains Mono').text(val)
      svg.append('text').attr('x', x + (cellW - 4) / 2).attr('y', startY - 8).attr('text-anchor', 'middle')
        .attr('fill', '#8b949e').attr('font-size', 10).text(i)
    })
    const cur = steps[step]
    svg.append('text').attr('x', W / 2).attr('y', startY + 70).attr('text-anchor', 'middle').attr('fill', '#8b949e').attr('font-size', 12).text(cur.action)
    svg.append('text').attr('x', W / 2).attr('y', startY + 88).attr('text-anchor', 'middle').attr('fill', '#f59e0b').attr('font-size', 11).text(`Window value: ${cur.windowValue}`)
  }, [step, mode])

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <div className="flex gap-2 mb-4">
        <button onClick={() => { setMode('fixed'); reset() }} className={`px-3 py-1 text-xs rounded border transition-colors ${mode === 'fixed' ? 'border-green text-green bg-green/10' : 'border-border text-muted hover:border-accent'}`}>Fixed Window</button>
        <button onClick={() => { setMode('variable'); reset() }} className={`px-3 py-1 text-xs rounded border transition-colors ${mode === 'variable' ? 'border-accent text-accent bg-accent/10' : 'border-border text-muted hover:border-accent'}`}>Variable Window</button>
      </div>
      <svg ref={svgRef} className="w-full" height={110} />
      <VisualizerControls step={step} maxSteps={steps.length - 1} isPlaying={isPlaying} onStepForward={stepForward} onStepBack={stepBack} onReset={reset} onTogglePlay={togglePlay} onSpeedChange={setSpeed} />
    </div>
  )
}
