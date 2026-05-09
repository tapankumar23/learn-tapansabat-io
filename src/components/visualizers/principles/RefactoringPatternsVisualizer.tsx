import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../useAnimationLoop'
import { VisualizerControls } from '../VisualizerControls'
import type { VisualizerProps } from '../visualizerRegistry'

interface RefactoringStep {
  pattern: string
  phase: string
  description: string
  before: string[]
  after: string[]
  highlightBefore: number[]
  highlightAfter: number[]
  accent: string
}

const STEPS: RefactoringStep[] = [
  {
    pattern: 'Extract Method',
    phase: '1 of 4',
    description: 'Identify a block of code that can stand alone as a named method',
    before: [
      'function printBill(order: Order) {',
      '  // compute total',
      '  let total = 0',
      '  for (const item of order.items)',
      '    total += item.price * item.qty',
      '  console.log(`Total: ${total}`)',
      '}',
    ],
    after: [
      'function printBill(order: Order) {',
      '  const total = calcTotal(order)',
      '  console.log(`Total: ${total}`)',
      '}',
      'function calcTotal(order: Order) {',
      '  return order.items.reduce(',
      '    (s, i) => s + i.price * i.qty, 0)',
      '}',
    ],
    highlightBefore: [2, 3, 4],
    highlightAfter: [4, 5, 6, 7],
    accent: '#fb923c',
  },
  {
    pattern: 'Rename Variable',
    phase: '2 of 4',
    description: 'Replace cryptic names with intention-revealing names',
    before: [
      'const d = new Date()',
      'const t = d.getTime()',
      'if (t > x) doA()',
    ],
    after: [
      'const now = new Date()',
      'const nowMs = now.getTime()',
      'if (nowMs > expiryMs) expireSession()',
    ],
    highlightBefore: [0, 1, 2],
    highlightAfter: [0, 1, 2],
    accent: '#a78bfa',
  },
  {
    pattern: 'Replace Conditional with Polymorphism',
    phase: '3 of 4',
    description: 'Swap type-checking if/switch for virtual dispatch',
    before: [
      'function getSpeed(animal: Animal) {',
      '  switch (animal.type) {',
      '    case "lion":   return 80',
      '    case "turtle": return 0.5',
      '    case "falcon": return 240',
      '  }',
      '}',
    ],
    after: [
      'class Lion   { speed() { return 80  } }',
      'class Turtle { speed() { return 0.5 } }',
      'class Falcon { speed() { return 240 } }',
      '',
      'animal.speed()  // polymorphic call',
    ],
    highlightBefore: [1, 2, 3, 4, 5],
    highlightAfter: [0, 1, 2, 4],
    accent: '#38bdf8',
  },
  {
    pattern: 'Introduce Parameter Object',
    phase: '4 of 4',
    description: 'Cluster frequently-passed parameters into a single object',
    before: [
      'function createReport(',
      '  start: Date, end: Date,',
      '  dept: string, format: string,',
      '  locale: string',
      ') { … }',
    ],
    after: [
      'interface ReportParams {',
      '  dateRange: { start: Date; end: Date }',
      '  dept: string',
      '  format: string',
      '  locale: string',
      '}',
      'function createReport(p: ReportParams) { … }',
    ],
    highlightBefore: [1, 2, 3],
    highlightAfter: [0, 1, 2, 3, 4, 5],
    accent: '#4ade80',
  },
]

export function RefactoringPatternsVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(STEPS.length - 1)

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const W = svgRef.current.parentElement?.offsetWidth ?? 640
    const cur = STEPS[step]
    const colW = (W - 52) / 2
    const leftX = 8
    const rightX = colW + 36
    const codeTop = 50

    // Panel backgrounds
    svg.append('rect').attr('x', leftX).attr('y', codeTop).attr('width', colW).attr('height', 180).attr('rx', 6)
      .attr('fill', 'rgba(248,113,113,0.06)').attr('stroke', '#f87171')
    svg.append('rect').attr('x', rightX).attr('y', codeTop).attr('width', colW).attr('height', 180).attr('rx', 6)
      .attr('fill', 'rgba(74,222,128,0.06)').attr('stroke', '#4ade80')

    // Labels
    svg.append('text').attr('x', leftX + 6).attr('y', codeTop + 16).attr('fill', '#f87171').attr('font-size', 11).attr('font-family', 'JetBrains Mono').text('BEFORE')
    svg.append('text').attr('x', rightX + 6).attr('y', codeTop + 16).attr('fill', '#4ade80').attr('font-size', 11).attr('font-family', 'JetBrains Mono').text('AFTER')

    // Lines
    cur.before.forEach((line, i) => {
      const isHL = cur.highlightBefore.includes(i)
      if (isHL) {
        svg.append('rect').attr('x', leftX).attr('y', codeTop + 20 + i * 17).attr('width', colW).attr('height', 17)
          .attr('fill', 'rgba(248,113,113,0.12)')
      }
      svg.append('text').attr('x', leftX + 6).attr('y', codeTop + 33 + i * 17).attr('fill', isHL ? '#f87171' : '#8b949e')
        .attr('font-size', 11).attr('font-family', 'JetBrains Mono').text(line)
    })
    cur.after.forEach((line, i) => {
      const isHL = cur.highlightAfter.includes(i)
      if (isHL) {
        svg.append('rect').attr('x', rightX).attr('y', codeTop + 20 + i * 17).attr('width', colW).attr('height', 17)
          .attr('fill', 'rgba(74,222,128,0.12)')
      }
      svg.append('text').attr('x', rightX + 6).attr('y', codeTop + 33 + i * 17).attr('fill', isHL ? '#4ade80' : '#8b949e')
        .attr('font-size', 11).attr('font-family', 'JetBrains Mono').text(line)
    })

    // Arrow
    svg.append('text').attr('x', W / 2).attr('y', codeTop + 90).attr('text-anchor', 'middle').attr('fill', cur.accent).attr('font-size', 20).text('⟹')

    // Header
    svg.append('text').attr('x', 8).attr('y', 18).attr('fill', cur.accent).attr('font-size', 13).attr('font-weight', 700).text(cur.pattern)
    svg.append('text').attr('x', 8).attr('y', 32).attr('fill', '#8b949e').attr('font-size', 10).text(cur.description)
    svg.append('text').attr('x', W - 8).attr('y', 18).attr('text-anchor', 'end').attr('fill', '#8b949e').attr('font-size', 10).text(cur.phase)
  }, [step])

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <svg ref={svgRef} className="w-full" height={250} />
      <VisualizerControls step={step} maxSteps={STEPS.length - 1} isPlaying={isPlaying} onStepForward={stepForward} onStepBack={stepBack} onReset={reset} onTogglePlay={togglePlay} onSpeedChange={setSpeed} />
    </div>
  )
}
