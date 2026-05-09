import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../useAnimationLoop'
import { VisualizerControls } from '../VisualizerControls'
import type { VisualizerProps } from '../visualizerRegistry'
import { appendPanel, appendMonoText, appendText, COLOR, FONT_SIZE } from './renderingUtils'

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
    appendPanel(svg, leftX, codeTop, colW, 180, 'rgba(248,113,113,0.06)', COLOR.beforeStroke)
    appendPanel(svg, rightX, codeTop, colW, 180, 'rgba(74,222,128,0.06)', COLOR.afterStroke)

    // Labels
    appendMonoText(svg, leftX + 6, codeTop + 16, COLOR.beforeStroke, FONT_SIZE.code, 'BEFORE')
    appendMonoText(svg, rightX + 6, codeTop + 16, COLOR.afterStroke, FONT_SIZE.code, 'AFTER')

    // Lines
    cur.before.forEach((line, i) => {
      const isHL = cur.highlightBefore.includes(i)
      if (isHL) {
        appendPanel(svg, leftX, codeTop + 20 + i * 17, colW, 17, 'rgba(248,113,113,0.12)', 'none')
      }
      appendMonoText(svg, leftX + 6, codeTop + 33 + i * 17, isHL ? COLOR.beforeStroke : COLOR.muted, FONT_SIZE.code, line)
    })
    cur.after.forEach((line, i) => {
      const isHL = cur.highlightAfter.includes(i)
      if (isHL) {
        appendPanel(svg, rightX, codeTop + 20 + i * 17, colW, 17, 'rgba(74,222,128,0.12)', 'none')
      }
      appendMonoText(svg, rightX + 6, codeTop + 33 + i * 17, isHL ? COLOR.afterStroke : COLOR.muted, FONT_SIZE.code, line)
    })

    // Arrow
    appendText(svg, W / 2, codeTop + 90, cur.accent, 20, '⟹', { textAnchor: 'middle' })

    // Header
    appendText(svg, 8, 18, cur.accent, FONT_SIZE.header, cur.pattern, { fontWeight: 700 })
    appendText(svg, 8, 32, COLOR.muted, FONT_SIZE.small, cur.description)
    appendText(svg, W - 8, 18, COLOR.muted, FONT_SIZE.small, cur.phase, { textAnchor: 'end' })
  }, [step])

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <svg ref={svgRef} className="w-full" height={250} />
      <VisualizerControls step={step} maxSteps={STEPS.length - 1} isPlaying={isPlaying} onStepForward={stepForward} onStepBack={stepBack} onReset={reset} onTogglePlay={togglePlay} onSpeedChange={setSpeed} />
    </div>
  )
}
