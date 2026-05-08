import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../useAnimationLoop'
import { VisualizerControls } from '../VisualizerControls'
import type { VisualizerProps } from '../visualizerRegistry'

// XOR walkthrough on array [4, 1, 2, 1, 2] — illustrates Single Number pattern
interface BitStep {
  desc: string
  curVal: number | null
  xorAcc: number
  prevXor: number
  arrayIdx: number
  done: boolean
}

const ARR = [4, 1, 2, 1, 2]

function toBin8(n: number): string {
  return (n >>> 0).toString(2).padStart(8, '0')
}

function buildSteps(): BitStep[] {
  const steps: BitStep[] = []
  let xor = 0
  steps.push({
    desc: 'Start: running XOR = 0. We will XOR each element of [4,1,2,1,2].',
    curVal: null,
    xorAcc: 0,
    prevXor: 0,
    arrayIdx: -1,
    done: false,
  })
  for (let i = 0; i < ARR.length; i++) {
    const prev = xor
    xor ^= ARR[i]
    steps.push({
      desc: `Step ${i + 1}: XOR ${ARR[i]} (${toBin8(ARR[i])}) with ${prev} (${toBin8(prev)}) → ${xor} (${toBin8(xor)})`,
      curVal: ARR[i],
      xorAcc: xor,
      prevXor: prev,
      arrayIdx: i,
      done: false,
    })
  }
  steps.push({
    desc: `Done! All duplicates cancelled via XOR. Single number = ${xor}`,
    curVal: null,
    xorAcc: xor,
    prevXor: xor,
    arrayIdx: ARR.length,
    done: true,
  })
  return steps
}

const STEPS = buildSteps()

const C = {
  bg: '#161b22',
  border: '#30363d',
  text: '#e6edf3',
  muted: '#8b949e',
  green: '#4ade80',
  blue: '#58a6ff',
  amber: '#f59e0b',
}

function renderBitRow(
  svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
  y: number,
  value: number,
  label: string,
  isHighlight: boolean,
  prevValue: number | undefined,
  W: number,
) {
  const bits = 8
  const cellW = Math.min(36, (W - 120) / bits)
  const cellH = 28
  const startX = 100

  svg
    .append('text')
    .attr('x', 8)
    .attr('y', y + cellH / 2 + 5)
    .attr('fill', C.muted)
    .attr('font-size', 10)
    .attr('font-family', 'JetBrains Mono, monospace')
    .text(label)

  for (let b = bits - 1; b >= 0; b--) {
    const bitIdx = bits - 1 - b
    const bit = (value >> b) & 1
    const prevBit = prevValue !== undefined ? (prevValue >> b) & 1 : bit
    const changed = prevValue !== undefined && bit !== prevBit
    const x = startX + bitIdx * (cellW + 2)

    svg
      .append('rect')
      .attr('x', x)
      .attr('y', y)
      .attr('width', cellW)
      .attr('height', cellH)
      .attr('rx', 4)
      .attr('fill', bit === 1 ? (changed ? 'rgba(245,158,11,0.4)' : 'rgba(88,166,255,0.2)') : C.bg)
      .attr('stroke', isHighlight ? (changed ? C.amber : C.blue) : C.border)
      .attr('stroke-width', isHighlight ? 1.5 : 1)

    svg
      .append('text')
      .attr('x', x + cellW / 2)
      .attr('y', y + cellH / 2 + 5)
      .attr('text-anchor', 'middle')
      .attr('fill', bit === 1 ? (changed ? C.amber : C.blue) : C.muted)
      .attr('font-size', 12)
      .attr('font-family', 'JetBrains Mono, monospace')
      .attr('font-weight', '600')
      .text(bit)
  }
}

export function BitManipulationVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const steps = STEPS
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(
    steps.length - 1,
  )

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const W = svgRef.current.parentElement?.offsetWidth ?? 560
    const H = 140
    svg.attr('height', H)

    const st = steps[step]

    // Row 1: Current number binary
    const curVal = st.curVal ?? 0
    renderBitRow(svg, 8, curVal, 'Current', st.curVal !== null, undefined, W)

    // Row 2: Running XOR accumulator (highlight changed bits)
    renderBitRow(svg, 50, st.xorAcc, 'XOR Acc', true, st.prevXor, W)

    // Row 3: Array element indicators
    for (let i = 0; i < ARR.length; i++) {
      const itemX = 100 + i * 42
      const isActive = i === st.arrayIdx
      const isDone = i < st.arrayIdx

      svg
        .append('circle')
        .attr('cx', itemX + 15)
        .attr('cy', 108)
        .attr('r', 13)
        .attr('fill', isActive ? 'rgba(88,166,255,0.25)' : C.bg)
        .attr('stroke', isActive ? C.blue : isDone ? C.green : C.border)
        .attr('stroke-width', isActive ? 2 : 1.5)

      svg
        .append('text')
        .attr('x', itemX + 15)
        .attr('y', 113)
        .attr('text-anchor', 'middle')
        .attr('fill', isActive ? C.blue : isDone ? C.green : C.muted)
        .attr('font-size', 11)
        .attr('font-family', 'JetBrains Mono, monospace')
        .attr('font-weight', '600')
        .text(ARR[i])
    }

    svg
      .append('text')
      .attr('x', 8)
      .attr('y', 113)
      .attr('fill', C.muted)
      .attr('font-size', 10)
      .attr('font-family', 'JetBrains Mono, monospace')
      .text('Array')

    // Description text
    svg
      .append('text')
      .attr('x', W / 2)
      .attr('y', H - 4)
      .attr('text-anchor', 'middle')
      .attr('fill', st.done ? C.green : C.muted)
      .attr('font-size', 10)
      .attr('font-family', 'JetBrains Mono, monospace')
      .text(st.desc.length > 80 ? st.desc.substring(0, 80) + '…' : st.desc)
  }, [step])

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <div className="flex flex-wrap gap-3 mb-2 text-xs font-mono text-muted">
        <span>
          <span
            className="inline-block w-3 h-3 rounded mr-1 align-middle"
            style={{ background: 'rgba(88,166,255,0.25)', border: `1.5px solid ${C.blue}` }}
          />
          Current bit = 1
        </span>
        <span>
          <span
            className="inline-block w-3 h-3 rounded mr-1 align-middle"
            style={{ background: 'rgba(245,158,11,0.4)', border: `1.5px solid ${C.amber}` }}
          />
          Bit changed by XOR
        </span>
        <span className="ml-2">XOR walkthrough on [4,1,2,1,2] — duplicates cancel, single remains</span>
      </div>
      <svg ref={svgRef} className="w-full" height={140} />
      <VisualizerControls
        step={step}
        maxSteps={steps.length - 1}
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
