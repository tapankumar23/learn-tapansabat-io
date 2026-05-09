import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../useAnimationLoop'
import { VisualizerControls } from '../VisualizerControls'
import type { VisualizerProps } from '../visualizerRegistry'
import { appendPanel, appendMonoText, appendText, COLOR, FONT_SIZE } from './renderingUtils'

interface Principle {
  id: string
  title: string
  subtitle: string
  before: string[]
  after: string[]
  accent: string
  note: string
}

const PRINCIPLES: Principle[] = [
  {
    id: 'dry',
    title: "DRY",
    subtitle: "Don't Repeat Yourself",
    before: [
      'function calcTax_US() {',
      '  return price * 0.08',
      '}',
      'function calcTax_CA() {',
      '  return price * 0.08  // copy',
      '}',
    ],
    after: [
      'function calcTax(',
      '  price: number,',
      '  rate = 0.08',
      ') {',
      '  return price * rate',
      '}',
    ],
    accent: '#a78bfa',
    note: 'Extract duplication into a single abstraction',
  },
  {
    id: 'kiss',
    title: 'KISS',
    subtitle: 'Keep It Simple, Stupid',
    before: [
      'function isEven(n: number) {',
      '  return n % 2 === 0',
      '    ? true : false',
      '}',
    ],
    after: [
      'function isEven(n: number) {',
      '  return n % 2 === 0',
      '}',
    ],
    accent: '#38bdf8',
    note: 'The simplest solution that works wins',
  },
  {
    id: 'yagni',
    title: 'YAGNI',
    subtitle: "You Aren't Gonna Need It",
    before: [
      '// "might need this later"',
      'function exportToXml() { … }',
      'function exportToCsv() { … }',
      'function exportToAvro() { … }',
      '// only CSV is ever used',
    ],
    after: [
      '// implement on demand',
      'function exportToCsv() {',
      '  // ← the one format used',
      '}',
    ],
    accent: '#4ade80',
    note: "Don't build what you don't need yet",
  },
]

export function DryKissYagniVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(PRINCIPLES.length - 1)

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const W = svgRef.current.parentElement?.offsetWidth ?? 640
    const H = 260
    const cur = PRINCIPLES[step]
    const colW = (W - 56) / 2
    const leftX = 8
    const rightX = colW + 40

    // Background panels
    appendPanel(svg, leftX, 44, colW, H - 72, 'rgba(248,113,113,0.07)', COLOR.beforeStroke)
    appendPanel(
      svg, rightX, 44, colW, H - 72,
      `rgba(${cur.accent === '#a78bfa' ? '167,139,250' : cur.accent === '#38bdf8' ? '56,189,248' : '74,222,128'},0.07)`,
      cur.accent,
    )

    // Panel headers
    appendMonoText(svg, leftX + 8, 62, COLOR.beforeStroke, FONT_SIZE.code, 'BEFORE ✗')
    appendMonoText(svg, rightX + 8, 62, cur.accent, FONT_SIZE.code, 'AFTER ✓')

    // Code
    cur.before.forEach((line, i) => {
      appendMonoText(svg, leftX + 8, 78 + i * 17, COLOR.codeFg, FONT_SIZE.code, line)
    })
    cur.after.forEach((line, i) => {
      appendMonoText(svg, rightX + 8, 78 + i * 17, COLOR.codeFg, FONT_SIZE.code, line)
    })

    // Arrow
    appendText(svg, W / 2, H / 2 + 8, cur.accent, 22, '→', { textAnchor: 'middle' })

    // Title badge
    appendPanel(
      svg, 8, 6, 56, 28,
      `rgba(${cur.accent === '#a78bfa' ? '167,139,250' : cur.accent === '#38bdf8' ? '56,189,248' : '74,222,128'},0.15)`,
      cur.accent, 5,
    )
    appendText(svg, 36, 25, cur.accent, FONT_SIZE.headerLg, cur.id.toUpperCase(), { textAnchor: 'middle', fontWeight: 700 })

    appendText(svg, 72, 18, COLOR.codeFg, FONT_SIZE.header, cur.subtitle, { fontWeight: 600 })
    appendText(svg, W / 2, H - 8, COLOR.muted, FONT_SIZE.note, cur.note, { textAnchor: 'middle' })
  }, [step])

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <svg ref={svgRef} className="w-full" height={260} />
      <VisualizerControls step={step} maxSteps={PRINCIPLES.length - 1} isPlaying={isPlaying} onStepForward={stepForward} onStepBack={stepBack} onReset={reset} onTogglePlay={togglePlay} onSpeedChange={setSpeed} />
    </div>
  )
}
