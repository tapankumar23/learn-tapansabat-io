import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../useAnimationLoop'
import { VisualizerControls } from '../VisualizerControls'
import type { VisualizerProps } from '../visualizerRegistry'
import { appendPanel, appendMonoText, appendText, COLOR, FONT_SIZE } from './renderingUtils'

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
    appendPanel(svg, 8, 40, W - 16, cur.lines.length * 18 + 16, COLOR.panelBgDark, COLOR.panelBorder)

    cur.lines.forEach((line, i) => {
      const isSmelly = cur.highlights.includes(i)
      if (isSmelly) {
        appendPanel(
          svg, 8, 40 + i * 18 + 6, W - 16, 18,
          `rgba(${cur.severity === 'high' ? '248,113,113' : '245,158,11'},0.15)`,
          'none',
        )
      }
      appendMonoText(svg, 20, 40 + i * 18 + 19, isSmelly ? sc : COLOR.muted, FONT_SIZE.code, line)
    })

    // Header
    const headerY = 28
    appendText(svg, 8, headerY, sc, FONT_SIZE.header, `${cur.icon}  ${cur.name}`, { fontWeight: 700 })
    appendPanel(svg, W - 80, 12, 72, 18, 'none', sc, 4)
    appendText(svg, W - 44, 25, sc, FONT_SIZE.small, `severity: ${cur.severity}`, { textAnchor: 'middle' })

    // Fix banner
    const fixY = 40 + cur.lines.length * 18 + 24
    appendPanel(svg, 8, fixY, W - 16, 26, COLOR.afterFill, COLOR.afterStroke, 5)
    appendMonoText(svg, 16, fixY + 17, COLOR.afterStroke, FONT_SIZE.small, `✓ Fix: ${cur.fix}`)
  }, [step])

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <svg ref={svgRef} className="w-full" height={320} />
      <VisualizerControls step={step} maxSteps={SMELLS.length - 1} isPlaying={isPlaying} onStepForward={stepForward} onStepBack={stepBack} onReset={reset} onTogglePlay={togglePlay} onSpeedChange={setSpeed} />
    </div>
  )
}
