import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../useAnimationLoop'
import { VisualizerControls } from '../VisualizerControls'
import type { VisualizerProps } from '../visualizerRegistry'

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
    svg.append('rect').attr('x', leftX).attr('y', 44).attr('width', colW).attr('height', H - 72).attr('rx', 6)
      .attr('fill', 'rgba(248,113,113,0.07)').attr('stroke', '#f87171')
    svg.append('rect').attr('x', rightX).attr('y', 44).attr('width', colW).attr('height', H - 72).attr('rx', 6)
      .attr('fill', `rgba(${cur.accent === '#a78bfa' ? '167,139,250' : cur.accent === '#38bdf8' ? '56,189,248' : '74,222,128'},0.07)`)
      .attr('stroke', cur.accent)

    // Panel headers
    svg.append('text').attr('x', leftX + 8).attr('y', 62).attr('fill', '#f87171').attr('font-size', 11).attr('font-family', 'JetBrains Mono').text('BEFORE ✗')
    svg.append('text').attr('x', rightX + 8).attr('y', 62).attr('fill', cur.accent).attr('font-size', 11).attr('font-family', 'JetBrains Mono').text('AFTER ✓')

    // Code
    cur.before.forEach((line, i) => {
      svg.append('text').attr('x', leftX + 8).attr('y', 78 + i * 17).attr('fill', '#e6edf3').attr('font-size', 11).attr('font-family', 'JetBrains Mono').text(line)
    })
    cur.after.forEach((line, i) => {
      svg.append('text').attr('x', rightX + 8).attr('y', 78 + i * 17).attr('fill', '#e6edf3').attr('font-size', 11).attr('font-family', 'JetBrains Mono').text(line)
    })

    // Arrow
    svg.append('text').attr('x', W / 2).attr('y', H / 2 + 8).attr('text-anchor', 'middle').attr('fill', cur.accent).attr('font-size', 22).text('→')

    // Title badge
    svg.append('rect').attr('x', 8).attr('y', 6).attr('width', 56).attr('height', 28).attr('rx', 5)
      .attr('fill', `rgba(${cur.accent === '#a78bfa' ? '167,139,250' : cur.accent === '#38bdf8' ? '56,189,248' : '74,222,128'},0.15)`)
      .attr('stroke', cur.accent)
    svg.append('text').attr('x', 36).attr('y', 25).attr('text-anchor', 'middle').attr('fill', cur.accent).attr('font-size', 14).attr('font-weight', 700).text(cur.id.toUpperCase())

    svg.append('text').attr('x', 72).attr('y', 18).attr('fill', '#e6edf3').attr('font-size', 13).attr('font-weight', 600).text(cur.subtitle)
    svg.append('text').attr('x', W / 2).attr('y', H - 8).attr('text-anchor', 'middle').attr('fill', '#8b949e').attr('font-size', 11).text(cur.note)
  }, [step])

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <svg ref={svgRef} className="w-full" height={260} />
      <VisualizerControls step={step} maxSteps={PRINCIPLES.length - 1} isPlaying={isPlaying} onStepForward={stepForward} onStepBack={stepBack} onReset={reset} onTogglePlay={togglePlay} onSpeedChange={setSpeed} />
    </div>
  )
}
