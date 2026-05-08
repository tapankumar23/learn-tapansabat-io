import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../useAnimationLoop'
import { VisualizerControls } from '../VisualizerControls'
import type { VisualizerProps } from '../visualizerRegistry'

type StepType = 'include' | 'exclude' | 'record'

interface SubsetsStep {
  type: StepType
  current: number[]
  index: number
  desc: string
}

const NUMS = [1, 2, 3]

function buildSubsetsSteps(): SubsetsStep[] {
  const stps: SubsetsStep[] = []
  const current: number[] = []

  function bt(index: number) {
    stps.push({ type: 'record', current: [...current], index, desc: `Record subset: [${current.join(', ')}]` })
    if (index === NUMS.length) return
    for (let i = index; i < NUMS.length; i++) {
      current.push(NUMS[i])
      stps.push({ type: 'include', current: [...current], index: i + 1, desc: `Include ${NUMS[i]}: current=[${current.join(',')}]` })
      bt(i + 1)
      current.pop()
      stps.push({ type: 'exclude', current: [...current], index: i + 1, desc: `Exclude ${NUMS[i]}: current=[${current.join(',')}]` })
    }
  }

  bt(0)
  return stps
}

const STEPS = buildSubsetsSteps()

const TYPE_COLORS: Record<StepType, string> = {
  include: '#4ade80',
  exclude: '#f59e0b',
  record: '#58a6ff',
}

export function BacktrackingVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const steps = STEPS
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(steps.length - 1)

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()
    const W = svgRef.current.parentElement?.offsetWidth ?? 600
    const cur = steps[step]
    const color = TYPE_COLORS[cur.type]

    // Draw input array
    const cellW = 44
    const startX = (W - NUMS.length * cellW) / 2
    const startY = 16

    svg.append('text').attr('x', startX - 8).attr('y', startY + 20).attr('text-anchor', 'end')
      .attr('fill', '#8b949e').attr('font-size', 11).attr('font-family', 'JetBrains Mono').text('input:')

    NUMS.forEach((v, i) => {
      const x = startX + i * cellW
      const inCurrent = cur.current.includes(v)
      svg.append('rect').attr('x', x + 2).attr('y', startY).attr('width', cellW - 4).attr('height', 32)
        .attr('rx', 5).attr('fill', inCurrent ? 'rgba(74,222,128,0.2)' : '#161b22')
        .attr('stroke', inCurrent ? '#4ade80' : '#30363d').attr('stroke-width', 1.5)
      svg.append('text').attr('x', x + cellW / 2).attr('y', startY + 21).attr('text-anchor', 'middle')
        .attr('fill', inCurrent ? '#4ade80' : '#e6edf3').attr('font-size', 14)
        .attr('font-family', 'JetBrains Mono').attr('font-weight', '600').text(v)
    })

    // Draw current subset
    const subY = 62
    svg.append('text').attr('x', startX - 8).attr('y', subY + 20).attr('text-anchor', 'end')
      .attr('fill', '#8b949e').attr('font-size', 11).attr('font-family', 'JetBrains Mono').text('subset:')

    if (cur.current.length === 0) {
      svg.append('text').attr('x', startX).attr('y', subY + 20)
        .attr('fill', '#8b949e').attr('font-size', 13).attr('font-family', 'JetBrains Mono').text('[ ]  (empty)')
    } else {
      cur.current.forEach((v, i) => {
        const x = startX + i * cellW
        svg.append('rect').attr('x', x + 2).attr('y', subY).attr('width', cellW - 4).attr('height', 32)
          .attr('rx', 5).attr('fill', `${color}33`).attr('stroke', color).attr('stroke-width', 1.5)
        svg.append('text').attr('x', x + cellW / 2).attr('y', subY + 21).attr('text-anchor', 'middle')
          .attr('fill', color).attr('font-size', 14).attr('font-family', 'JetBrains Mono').attr('font-weight', '600').text(v)
      })
    }

    // Type badge + description
    const badgeX = W - 10
    svg.append('text').attr('x', badgeX).attr('y', 20).attr('text-anchor', 'end')
      .attr('fill', color).attr('font-size', 11).attr('font-family', 'JetBrains Mono').attr('font-weight', '700')
      .text(cur.type.toUpperCase())

    svg.append('text').attr('x', W / 2).attr('y', 108).attr('text-anchor', 'middle')
      .attr('fill', '#8b949e').attr('font-size', 11).attr('font-family', 'JetBrains Mono')
      .text(cur.desc.length > 58 ? cur.desc.substring(0, 58) + '…' : cur.desc)
  }, [step])

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <svg ref={svgRef} className="w-full" height={120} />
      <VisualizerControls step={step} maxSteps={steps.length - 1} isPlaying={isPlaying} onStepForward={stepForward} onStepBack={stepBack} onReset={reset} onTogglePlay={togglePlay} onSpeedChange={setSpeed} />
    </div>
  )
}
