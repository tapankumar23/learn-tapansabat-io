import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../useAnimationLoop'
import { VisualizerControls } from '../VisualizerControls'
import type { VisualizerProps } from '../visualizerRegistry'

interface CodeStep {
  label: string
  before: string[]
  after: string[]
  highlight: 'before' | 'after' | 'both'
  note: string
}

const STEPS: CodeStep[] = [
  {
    label: 'Meaningful Names',
    before: ['function d(a: number, b: number) {', '  return a * b * 0.1', '}'],
    after: ['function calculateDiscount(', '  price: number, rate: number', ') {', '  return price * rate * 0.1', '}'],
    highlight: 'before',
    note: 'Rename cryptic identifiers to reveal intent',
  },
  {
    label: 'Single Responsibility',
    before: ['function processUser(u: User) {', '  validateEmail(u.email)', '  saveToDb(u)', '  sendWelcomeEmail(u)', '  generateReport(u)', '}'],
    after: ['function validateUser(u: User) { … }', 'function persistUser(u: User) { … }', 'function notifyUser(u: User) { … }'],
    highlight: 'both',
    note: 'One function → one reason to change',
  },
  {
    label: 'Avoid Magic Numbers',
    before: ['if (score > 89) grade = "A"', 'if (score > 79) grade = "B"', 'timeout = 86400000'],
    after: ['const A_THRESHOLD = 90', 'const B_THRESHOLD = 80', 'const ONE_DAY_MS = 86_400_000'],
    highlight: 'before',
    note: 'Constants communicate meaning',
  },
  {
    label: 'Early Return / Guard Clauses',
    before: ['function process(u: User|null) {', '  if (u !== null) {', '    if (u.active) {', '      // 10 lines deep', '    }', '  }', '}'],
    after: ['function process(u: User|null) {', '  if (!u) return', '  if (!u.active) return', '  // flat happy path', '}'],
    highlight: 'after',
    note: 'Fail fast, keep the happy path flat',
  },
  {
    label: 'Comments → Code',
    before: ['// increment i by 1', 'i++', '// check if user is admin', 'if (u.role === 0) { … }'],
    after: ['i++   // no comment needed', 'const isAdmin = u.role === UserRole.Admin', 'if (isAdmin) { … }'],
    highlight: 'after',
    note: 'Good names make most comments redundant',
  },
]

export function CleanCodeVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(STEPS.length - 1)

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const W = svgRef.current.parentElement?.offsetWidth ?? 640
    const H = 240
    const cur = STEPS[step]
    const colW = (W - 48) / 2
    const leftX = 8
    const rightX = colW + 32

    // Panel backgrounds
    svg.append('rect').attr('x', leftX).attr('y', 8).attr('width', colW).attr('height', H - 40).attr('rx', 6)
      .attr('fill', cur.highlight === 'before' || cur.highlight === 'both' ? 'rgba(248,113,113,0.08)' : '#161b22')
      .attr('stroke', cur.highlight === 'before' || cur.highlight === 'both' ? '#f87171' : '#30363d')
    svg.append('rect').attr('x', rightX).attr('y', 8).attr('width', colW).attr('height', H - 40).attr('rx', 6)
      .attr('fill', cur.highlight === 'after' || cur.highlight === 'both' ? 'rgba(74,222,128,0.08)' : '#161b22')
      .attr('stroke', cur.highlight === 'after' || cur.highlight === 'both' ? '#4ade80' : '#30363d')

    // Panel labels
    svg.append('text').attr('x', leftX + 8).attr('y', 28).attr('fill', '#f87171').attr('font-size', 11).attr('font-family', 'JetBrains Mono').text('BEFORE')
    svg.append('text').attr('x', rightX + 8).attr('y', 28).attr('fill', '#4ade80').attr('font-size', 11).attr('font-family', 'JetBrains Mono').text('AFTER')

    // Code lines
    cur.before.forEach((line, i) => {
      svg.append('text').attr('x', leftX + 8).attr('y', 46 + i * 18).attr('fill', '#e6edf3').attr('font-size', 11).attr('font-family', 'JetBrains Mono').text(line)
    })
    cur.after.forEach((line, i) => {
      svg.append('text').attr('x', rightX + 8).attr('y', 46 + i * 18).attr('fill', '#e6edf3').attr('font-size', 11).attr('font-family', 'JetBrains Mono').text(line)
    })

    // Arrow
    svg.append('text').attr('x', W / 2).attr('y', H / 2 - 10).attr('text-anchor', 'middle').attr('fill', '#58a6ff').attr('font-size', 18).text('→')

    // Bottom note
    svg.append('text').attr('x', W / 2).attr('y', H - 16).attr('text-anchor', 'middle').attr('fill', '#8b949e').attr('font-size', 11).text(`[${step + 1}/${STEPS.length}] ${cur.label}: ${cur.note}`)
  }, [step])

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <svg ref={svgRef} className="w-full" height={240} />
      <VisualizerControls step={step} maxSteps={STEPS.length - 1} isPlaying={isPlaying} onStepForward={stepForward} onStepBack={stepBack} onReset={reset} onTogglePlay={togglePlay} onSpeedChange={setSpeed} />
    </div>
  )
}
