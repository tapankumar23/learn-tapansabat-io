import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../useAnimationLoop'
import { VisualizerControls } from '../VisualizerControls'
import type { VisualizerProps } from '../visualizerRegistry'

interface PatternStep {
  activeIndex: number
  desc: string
}

const PATTERNS = [
  { name: 'Two Sum', tool: 'HashMap', color: '#58a6ff' },
  { name: 'Best Time Stock', tool: 'Min Track', color: '#4ade80' },
  { name: 'Valid Anagram', tool: 'Char Count', color: '#f59e0b' },
  { name: 'Top K Frequent', tool: 'Min-Heap', color: '#a78bfa' },
  { name: 'Longest Subarray', tool: 'Sliding Win', color: '#22d3ee' },
  { name: 'Subarray Sum K', tool: 'Prefix+Map', color: '#f87171' },
  { name: 'Product Except', tool: 'Prefix L/R', color: '#4ade80' },
  { name: 'Trapping Rain', tool: 'Two Pointer', color: '#f59e0b' },
  { name: '3 Sum', tool: 'Sort+2ptr', color: '#58a6ff' },
  { name: 'Max Subarray', tool: 'Kadane', color: '#a78bfa' },
  { name: 'Sort Colors', tool: 'Dutch Flag', color: '#22d3ee' },
]

function buildSteps(): PatternStep[] {
  const steps: PatternStep[] = []
  steps.push({ activeIndex: -1, desc: 'MANG must-know problems. Step through each pattern.' })
  for (let i = 0; i < PATTERNS.length; i++) {
    steps.push({
      activeIndex: i,
      desc: `${PATTERNS[i].name} — use: ${PATTERNS[i].tool}`,
    })
  }
  return steps
}

const STEPS = buildSteps()

export function MixedMustDoVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const steps = STEPS
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(steps.length - 1)

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()
    const W = svgRef.current.parentElement?.offsetWidth ?? 600
    const cur = steps[step]

    const cols = Math.min(4, Math.floor(W / 120))
    const cardW = Math.floor((W - 16) / cols) - 4
    const cardH = 38

    PATTERNS.forEach((p, i) => {
      const col = i % cols
      const row = Math.floor(i / cols)
      const x = 8 + col * (cardW + 4)
      const y = 8 + row * (cardH + 6)
      const isActive = cur.activeIndex === i
      const wasSeen = cur.activeIndex > i

      svg.append('rect').attr('x', x).attr('y', y).attr('width', cardW).attr('height', cardH)
        .attr('rx', 6)
        .attr('fill', isActive ? `${p.color}33` : wasSeen ? 'rgba(74,222,128,0.07)' : '#161b22')
        .attr('stroke', isActive ? p.color : wasSeen ? '#30363d' : '#30363d')
        .attr('stroke-width', isActive ? 2 : 1)

      svg.append('text').attr('x', x + 8).attr('y', y + 14)
        .attr('fill', isActive ? p.color : '#e6edf3').attr('font-size', 10)
        .attr('font-family', 'JetBrains Mono').attr('font-weight', isActive ? '700' : '400')
        .text(p.name)

      svg.append('text').attr('x', x + 8).attr('y', y + 28)
        .attr('fill', isActive ? p.color : '#8b949e').attr('font-size', 9)
        .attr('font-family', 'JetBrains Mono')
        .text(p.tool)
    })

    // Description at bottom
    const rows = Math.ceil(PATTERNS.length / cols)
    const descY = 8 + rows * (cardH + 6) + 8
    svg.append('text').attr('x', W / 2).attr('y', descY).attr('text-anchor', 'middle')
      .attr('fill', '#8b949e').attr('font-size', 11).attr('font-family', 'JetBrains Mono')
      .text(cur.desc)
  }, [step])

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <svg ref={svgRef} className="w-full" height={130} />
      <VisualizerControls step={step} maxSteps={steps.length - 1} isPlaying={isPlaying} onStepForward={stepForward} onStepBack={stepBack} onReset={reset} onTogglePlay={togglePlay} onSpeedChange={setSpeed} />
    </div>
  )
}
