import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../useAnimationLoop'
import { VisualizerControls } from '../VisualizerControls'
import type { VisualizerProps } from '../visualizerRegistry'

interface SmellStep {
  name: string
  icon: string
  severity: 'low' | 'medium' | 'high'
  lines: string[]
  highlights: number[]  // 0-indexed line indices that smell
  fix: string
}

const SMELLS: SmellStep[] = [
  {
    name: 'Long Method',
    icon: '📏',
    severity: 'high',
    lines: [
      'function handleOrder(order: Order) {',
      '  // validate',
      '  if (!order.id) throw new Error("no id")',
      '  if (!order.items.length) throw new Error("empty")',
      '  // calculate',
      '  const total = order.items.reduce((s,i)=>s+i.price,0)',
      '  const tax = total * 0.1',
      '  // persist',
      '  db.save({ ...order, total, tax })',
      '  // notify',
      '  mailer.send(order.email, "confirmed")',
      '}   // 40+ more lines…',
    ],
    highlights: [0, 11],
    fix: 'Extract validateOrder(), calculateTotal(), persistOrder(), notifyCustomer()',
  },
  {
    name: 'Magic Numbers',
    icon: '🔮',
    severity: 'medium',
    lines: [
      'if (user.age < 13) block()',
      'if (user.age > 120) block()',
      'const fee = amount * 0.029 + 0.30',
      'setTimeout(cleanup, 86400000)',
    ],
    highlights: [0, 1, 2, 3],
    fix: 'Replace with MIN_AGE, MAX_AGE, STRIPE_RATE, STRIPE_FEE, ONE_DAY_MS',
  },
  {
    name: 'Duplicate Code',
    icon: '🔁',
    severity: 'high',
    lines: [
      '// UserController',
      'const hash = crypto.createHash("sha256")',
      '  .update(pw).digest("hex")',
      '',
      '// AuthController',
      'const hash = crypto.createHash("sha256")',
      '  .update(pw).digest("hex")',
    ],
    highlights: [1, 2, 5, 6],
    fix: 'Extract hashPassword(pw: string) utility once in shared lib',
  },
  {
    name: 'Feature Envy',
    icon: '👀',
    severity: 'medium',
    lines: [
      'class Invoice {',
      '  format(customer: Customer) {',
      '    const name = customer.getName()',
      '    const addr = customer.getAddress()',
      '    const tier = customer.getMemberTier()',
      '    // uses Customer 5x, Invoice 0x',
      '  }',
      '}',
    ],
    highlights: [2, 3, 4, 5],
    fix: 'Move format() to Customer class where the data lives',
  },
  {
    name: 'God Object',
    icon: '🛐',
    severity: 'high',
    lines: [
      'class App {',
      '  handleLogin() { … }',
      '  renderDashboard() { … }',
      '  calculateTax() { … }',
      '  sendEmail() { … }',
      '  connectDatabase() { … }',
      '  // 2000 more lines…',
      '}',
    ],
    highlights: [0, 7],
    fix: 'Split into AuthService, DashboardView, TaxCalculator, Mailer, DB',
  },
]

function severityColor(s: SmellStep['severity']) {
  if (s === 'high') return '#f87171'
  if (s === 'medium') return '#f59e0b'
  return '#8b949e'
}

export function CodeSmellsVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(SMELLS.length - 1)

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const W = svgRef.current.parentElement?.offsetWidth ?? 640
    const cur = SMELLS[step]
    const sc = severityColor(cur.severity)

    // Code panel
    svg.append('rect').attr('x', 8).attr('y', 40).attr('width', W - 16).attr('height', cur.lines.length * 18 + 16).attr('rx', 6)
      .attr('fill', '#0d1117').attr('stroke', '#30363d')

    cur.lines.forEach((line, i) => {
      const isSmelly = cur.highlights.includes(i)
      if (isSmelly) {
        svg.append('rect').attr('x', 8).attr('y', 40 + i * 18 + 6).attr('width', W - 16).attr('height', 18)
          .attr('fill', `rgba(${cur.severity === 'high' ? '248,113,113' : '245,158,11'},0.15)`)
      }
      svg.append('text').attr('x', 20).attr('y', 40 + i * 18 + 19)
        .attr('fill', isSmelly ? sc : '#8b949e').attr('font-size', 11).attr('font-family', 'JetBrains Mono').text(line)
    })

    // Header
    const headerY = 28
    svg.append('text').attr('x', 8).attr('y', headerY).attr('fill', sc).attr('font-size', 13).attr('font-weight', 700)
      .text(`${cur.icon}  ${cur.name}`)
    svg.append('rect').attr('x', W - 80).attr('y', 12).attr('width', 72).attr('height', 18).attr('rx', 4)
      .attr('fill', 'none').attr('stroke', sc)
    svg.append('text').attr('x', W - 44).attr('y', 25).attr('text-anchor', 'middle').attr('fill', sc).attr('font-size', 10)
      .text(`severity: ${cur.severity}`)

    // Fix banner
    const fixY = 40 + cur.lines.length * 18 + 24
    svg.append('rect').attr('x', 8).attr('y', fixY).attr('width', W - 16).attr('height', 26).attr('rx', 5)
      .attr('fill', 'rgba(74,222,128,0.08)').attr('stroke', '#4ade80')
    svg.append('text').attr('x', 16).attr('y', fixY + 17).attr('fill', '#4ade80').attr('font-size', 10).attr('font-family', 'JetBrains Mono')
      .text(`✓ Fix: ${cur.fix}`)
  }, [step])

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <svg ref={svgRef} className="w-full" height={320} />
      <VisualizerControls step={step} maxSteps={SMELLS.length - 1} isPlaying={isPlaying} onStepForward={stepForward} onStepBack={stepBack} onReset={reset} onTogglePlay={togglePlay} onSpeedChange={setSpeed} />
    </div>
  )
}
