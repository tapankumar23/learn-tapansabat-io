import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../useAnimationLoop'
import { VisualizerControls } from '../VisualizerControls'
import type { VisualizerProps } from '../visualizerRegistry'

type ExampleKey = 'nge' | 'temp' | 'hist'

interface MonoStep {
  i: number
  val: number | string
  stackContents: number[]
  result: number[]
  action: string
}

const EXAMPLES: Record<ExampleKey, { arr: number[]; label: string; run: (arr: number[]) => MonoStep[] }> = {
  nge: {
    arr: [2, 1, 5, 6, 2, 3],
    label: 'Next Greater Element',
    run(arr) {
      const steps: MonoStep[] = []
      const n = arr.length
      const result = new Array<number>(n).fill(-1)
      const stack: number[] = []
      for (let i = 0; i <= n; i++) {
        const pops: number[] = []
        while (stack.length && arr[stack[stack.length - 1]] < (i < n ? arr[i] : 0)) {
          const popped = stack.pop()!
          result[popped] = i < n ? arr[i] : -1
          pops.push(popped)
        }
        const action = pops.length
          ? `Pop idx ${pops.map(x => `${x}(val${arr[x]})`).join(', ')} → NGE=${i < n ? arr[i] : -1}`
          : i < n ? `Push idx ${i} (val ${arr[i]})` : 'End sentinel flush'
        if (i < n) stack.push(i)
        steps.push({ i: i < n ? i : -1, val: i < n ? arr[i] : 'END', stackContents: stack.slice(), result: result.slice(), action })
      }
      return steps
    }
  },
  temp: {
    arr: [73, 74, 75, 71, 69, 72, 76, 73],
    label: 'Daily Temperatures',
    run(arr) {
      const steps: MonoStep[] = []
      const n = arr.length
      const result = new Array<number>(n).fill(0)
      const stack: number[] = []
      for (let i = 0; i < n; i++) {
        const pops: number[] = []
        while (stack.length && arr[stack[stack.length - 1]] < arr[i]) {
          const popped = stack.pop()!
          result[popped] = i - popped
          pops.push(popped)
        }
        const action = pops.length
          ? `Pop idx ${pops.join(', ')} → wait=${pops.map(x => i - x).join(',')}`
          : `Push idx ${i} (temp=${arr[i]})`
        stack.push(i)
        steps.push({ i, val: arr[i], stackContents: stack.slice(), result: result.slice(), action })
      }
      return steps
    }
  },
  hist: {
    arr: [2, 1, 5, 6, 2, 3],
    label: 'Largest Rectangle Histogram',
    run(arr) {
      const steps: MonoStep[] = []
      const n = arr.length
      const result = new Array<number>(n).fill(0)
      const stack: number[] = []
      let maxArea = 0
      for (let i = 0; i <= n; i++) {
        const h = i === n ? 0 : arr[i]
        const pops: Array<{ idx: number; area: number }> = []
        while (stack.length && arr[stack[stack.length - 1]] > h) {
          const popped = stack.pop()!
          const height = arr[popped]
          const width = stack.length ? i - stack[stack.length - 1] - 1 : i
          const area = height * width
          if (area > maxArea) maxArea = area
          result[popped] = area
          pops.push({ idx: popped, area })
        }
        const action = pops.length
          ? `Pop: area=${pops[0].area} (maxSoFar=${maxArea})`
          : i < n ? `Push idx ${i} (h=${h})` : 'Sentinel flush done'
        if (i < n) stack.push(i)
        steps.push({ i: i < n ? i : -1, val: i < n ? arr[i] : 0, stackContents: stack.slice(), result: result.slice(), action })
      }
      return steps
    }
  }
}

export function MonotonicStackVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [example, setExample] = useState<ExampleKey>('nge')

  const eg = EXAMPLES[example]
  const steps = eg.run(eg.arr)
  const arr = eg.arr

  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(steps.length - 1)

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const W = svgRef.current.parentElement?.offsetWidth ?? 600
    const H = 160
    const cur = steps[step]

    const n = arr.length
    const margin = { top: 16, right: 16, bottom: 28, left: 24 }
    const vizW = Math.min(W * 0.6, W - 140)
    const innerW = vizW - margin.left - margin.right
    const innerH = H - margin.top - margin.bottom

    const maxVal = d3.max(arr) ?? 1
    const xScale = d3.scaleBand().domain(d3.range(n).map(String)).range([0, innerW]).padding(0.12)
    const yScale = d3.scaleLinear().domain([0, maxVal + 1]).range([innerH, 0])

    const stackSet = new Set(cur.stackContents)
    const currentI = cur.i

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`)

    g.selectAll<SVGRectElement, number>('rect.bar').data(arr).enter().append('rect').attr('class', 'bar')
      .attr('x', (_, i) => xScale(String(i)) ?? 0)
      .attr('y', d => yScale(d))
      .attr('width', xScale.bandwidth())
      .attr('height', d => innerH - yScale(d))
      .attr('rx', 3)
      .attr('fill', (_, i) => i === currentI ? 'rgba(244,114,182,0.6)' : stackSet.has(i) ? 'rgba(244,114,182,0.25)' : '#30363d')
      .attr('stroke', (_, i) => (i === currentI || stackSet.has(i)) ? '#f472b6' : 'transparent')
      .attr('stroke-width', 1.5)

    g.selectAll<SVGTextElement, number>('text.val').data(arr).enter().append('text').attr('class', 'val')
      .attr('x', (_, i) => (xScale(String(i)) ?? 0) + xScale.bandwidth() / 2)
      .attr('y', d => yScale(d) - 3)
      .attr('text-anchor', 'middle').attr('font-size', '10px').attr('font-family', 'JetBrains Mono,monospace')
      .attr('fill', (_, i) => i === currentI ? '#f472b6' : '#8b949e').text(d => d)

    g.selectAll<SVGTextElement, number>('text.idx').data(arr).enter().append('text').attr('class', 'idx')
      .attr('x', (_, i) => (xScale(String(i)) ?? 0) + xScale.bandwidth() / 2)
      .attr('y', innerH + 16)
      .attr('text-anchor', 'middle').attr('font-size', '9px').attr('font-family', 'JetBrains Mono,monospace')
      .attr('fill', '#8b949e').text((_, i) => i)

    const stackX = vizW + 16
    const stackLabel = svg.append('text').attr('x', stackX).attr('y', 14)
      .attr('fill', '#8b949e').attr('font-size', 9).attr('font-family', 'JetBrains Mono,monospace').text('stack')
    void stackLabel

    const maxItems = 6
    const stackItems = cur.stackContents.slice(-maxItems)
    stackItems.forEach((idx, si) => {
      const sy = H - margin.bottom - si * 22 - 14
      svg.append('rect').attr('x', stackX).attr('y', sy - 14).attr('width', W - stackX - 8).attr('height', 18).attr('rx', 3)
        .attr('fill', 'rgba(244,114,182,0.15)').attr('stroke', '#f472b6')
      svg.append('text').attr('x', stackX + 4).attr('y', sy).attr('fill', '#f472b6').attr('font-size', 10).attr('font-family', 'JetBrains Mono,monospace')
        .text(`idx${idx}(${arr[idx]})`)
    })
    if (!cur.stackContents.length) {
      svg.append('text').attr('x', stackX + 4).attr('y', H - margin.bottom - 8).attr('fill', '#8b949e').attr('font-size', 9).text('(empty)')
    }

    svg.append('text').attr('x', W / 2).attr('y', H - 4).attr('text-anchor', 'middle')
      .attr('fill', '#f59e0b').attr('font-size', 10).text(cur.action.length > 55 ? cur.action.slice(0, 55) + '...' : cur.action)
  }, [step, example])

  const EXAMPLE_KEYS: ExampleKey[] = ['nge', 'temp', 'hist']

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <div className="flex gap-2 mb-4 flex-wrap">
        {EXAMPLE_KEYS.map(k => (
          <button key={k} onClick={() => { setExample(k); reset() }}
            className={`px-3 py-1 text-xs rounded border transition-colors ${example === k ? 'border-accent text-accent bg-accent/10' : 'border-border text-muted hover:border-accent'}`}>
            {EXAMPLES[k].label}
          </button>
        ))}
      </div>
      <svg ref={svgRef} className="w-full" height={160} />
      <VisualizerControls step={step} maxSteps={steps.length - 1} isPlaying={isPlaying} onStepForward={stepForward} onStepBack={stepBack} onReset={reset} onTogglePlay={togglePlay} onSpeedChange={setSpeed} />
    </div>
  )
}
