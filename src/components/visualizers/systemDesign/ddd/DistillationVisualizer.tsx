import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../../useAnimationLoop'
import { VisualizerControls } from '../../VisualizerControls'
import type { VisualizerProps } from '../../visualizerRegistry'
import { COLORS } from './dddUtils'

// Steps:
// 0 – All domain mixed: core, supporting, generic undifferentiated
// 1 – Three subdomain types separated: core / supporting / generic
// 2 – Core domain highlighted with investment signal
// 3 – Segregated core module structure
// 4 – Cohesive mechanism: algorithm wrapped in named interface

const BG = COLORS.BG
const BG_CARD = COLORS.BG_CARD
const TEXT = COLORS.TEXT
const MUTED = COLORS.MUTED
const ACCENT = COLORS.GOLD
const BLUE = COLORS.BLUE
const GREEN = COLORS.GREEN
const VIOLET = COLORS.VIOLET
const RED = COLORS.RED

export function DistillationVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } =
    useAnimationLoop(4)

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const W = svgRef.current.parentElement?.offsetWidth ?? 680
    const H = 260

    function box(cx: number, cy: number, w: number, h: number, label: string, sub: string | null, stroke: string, opacity = 1) {
      const g = svg.append('g').style('opacity', opacity)
      g.append('rect')
        .attr('x', cx - w / 2).attr('y', cy - h / 2)
        .attr('width', w).attr('height', h)
        .attr('rx', 8).attr('fill', BG_CARD)
        .attr('stroke', stroke).attr('stroke-width', 1.5)
      g.append('text').attr('x', cx).attr('y', sub ? cy - 4 : cy + 4)
        .attr('text-anchor', 'middle').attr('fill', TEXT)
        .attr('font-size', 11).attr('font-family', 'JetBrains Mono, monospace')
        .text(label)
      if (sub) {
        g.append('text').attr('x', cx).attr('y', cy + 11)
          .attr('text-anchor', 'middle').attr('fill', MUTED).attr('font-size', 9).text(sub)
      }
      return g
    }

    function lbl(x: number, y: number, text: string, color: string = MUTED, size = 10) {
      svg.append('text').attr('x', x).attr('y', y).attr('text-anchor', 'middle')
        .attr('fill', color).attr('font-size', size).text(text)
    }

    function arrow(x1: number, y1: number, x2: number, y2: number, color: string) {
      svg.append('line')
        .attr('x1', x1).attr('y1', y1).attr('x2', x2).attr('y2', y2)
        .attr('stroke', color).attr('stroke-width', 1.5)
    }

    const s = W / 700

    if (step === 0) {
      lbl(W / 2, 18, '15.0 — All domain mixed: core, supporting, generic undifferentiated', MUTED)
      const items = [
        'Pricing Engine', 'Email Sender', 'Risk Scoring', 'Auth Service',
        'Routing Algorithm', 'Order Management', 'PDF Generator', 'User Profiles',
        'Recommendation AI', 'Audit Logging', 'Payments', 'Map Rendering',
      ]
      items.forEach((item, i) => {
        const col = i % 4
        const row = Math.floor(i / 4)
        box(110 * s + col * 160 * s, 80 + row * 70, 140 * s, 44, item, '', MUTED)
      })
      lbl(W / 2, H - 10, 'Without distillation: all parts feel equally important — investment is scattered', RED)
    }

    if (step === 1) {
      lbl(W / 2, 18, '15.1 — Three subdomain types: core / supporting / generic', ACCENT)
      // Core (left)
      svg.append('rect').attr('x', 20 * s).attr('y', 36).attr('width', 200 * s).attr('height', 190)
        .attr('rx', 10).attr('fill', 'rgba(251,146,60,0.06)').attr('stroke', ACCENT).attr('stroke-width', 2)
      lbl(120 * s, 54, 'Core Domain', ACCENT, 12)
      lbl(120 * s, 68, 'build, invest deeply', MUTED, 9)
      ;['Pricing Engine', 'Risk Scoring', 'Routing Algorithm'].forEach((t, i) => {
        box(120 * s, 100 + i * 50, 155 * s, 36, t, '', ACCENT)
      })
      // Supporting (center)
      svg.append('rect').attr('x', 250 * s).attr('y', 36).attr('width', 200 * s).attr('height', 190)
        .attr('rx', 10).attr('fill', 'rgba(96,165,250,0.05)').attr('stroke', BLUE).attr('stroke-width', 1.5)
      lbl(350 * s, 54, 'Supporting', BLUE, 12)
      lbl(350 * s, 68, 'build, less rigor', MUTED, 9)
      ;['Order Management', 'User Profiles', 'Audit Logging'].forEach((t, i) => {
        box(350 * s, 100 + i * 50, 155 * s, 36, t, '', BLUE)
      })
      // Generic (right)
      svg.append('rect').attr('x', 480 * s).attr('y', 36).attr('width', 200 * s).attr('height', 190)
        .attr('rx', 10).attr('fill', 'rgba(74,222,128,0.04)').attr('stroke', GREEN).attr('stroke-width', 1.5)
      lbl(580 * s, 54, 'Generic', GREEN, 12)
      lbl(580 * s, 68, 'buy / use open source', MUTED, 9)
      ;['Auth Service', 'Email Sender', 'PDF Generator'].forEach((t, i) => {
        box(580 * s, 100 + i * 50, 155 * s, 36, t, '', GREEN)
      })
      lbl(W / 2, H - 10, 'Invest deeply in core; buy generic; build supporting with less rigor', MUTED)
    }

    if (step === 2) {
      lbl(W / 2, 18, '15.2 — Highlighted core: mark what matters most', ACCENT)
      // Big codebase blob
      svg.append('rect').attr('x', 20 * s).attr('y', 38).attr('width', 640 * s).attr('height', 185)
        .attr('rx', 10).attr('fill', BG_CARD).attr('stroke', COLORS.BORDER).attr('stroke-width', 1.5)
      lbl(W / 2, 56, 'Codebase', MUTED)
      // Non-core (grey)
      ;[
        [80 * s, 90], [240 * s, 90], [480 * s, 90], [580 * s, 90],
        [80 * s, 165], [480 * s, 165], [580 * s, 165],
      ].forEach(([cx, cy]) => box(cx as number, cy as number, 120 * s, 36, 'supporting/generic', '', MUTED, 0.4))
      // Core (highlighted)
      ;[
        [350 * s, 90, 'RiskEngine', '«CORE»'],
        [350 * s, 165, 'PricingModel', '«CORE»'],
        [200 * s, 165, 'RoutingAlgo', '«CORE»'],
      ].forEach(([cx, cy, label, sub]) => {
        box(cx as number, cy as number, 130 * s, 40, label as string, sub as string, ACCENT)
      })
      lbl(W / 2, H - 10, 'Highlighted core signals investment priority — core changes get deeper review', MUTED)
    }

    if (step === 3) {
      lbl(W / 2, 18, '15.3 — Segregated core: physical module separation', ACCENT)
      // Module boxes
      svg.append('rect').attr('x', 20 * s).attr('y', 38).attr('width', 200 * s).attr('height', 185)
        .attr('rx', 10).attr('fill', 'rgba(251,146,60,0.07)').attr('stroke', ACCENT).attr('stroke-width', 2)
      lbl(120 * s, 56, 'domain.core/', ACCENT, 11)
      ;['RiskEngine.java', 'LoanOffer.java', 'RiskScore.java', 'PricingModel.java'].forEach((t, i) => {
        lbl(120 * s, 80 + i * 22, t, MUTED)
      })
      svg.append('rect').attr('x', 250 * s).attr('y', 38).attr('width', 200 * s).attr('height', 185)
        .attr('rx', 10).attr('fill', 'rgba(96,165,250,0.04)').attr('stroke', BLUE).attr('stroke-width', 1.5)
      lbl(350 * s, 56, 'domain.support/', BLUE, 11)
      ;['ApplicationWorkflow.java', 'DocumentStorage.java', 'AuditLogger.java'].forEach((t, i) => {
        lbl(350 * s, 80 + i * 22, t, MUTED)
      })
      svg.append('rect').attr('x', 480 * s).attr('y', 38).attr('width', 200 * s).attr('height', 185)
        .attr('rx', 10).attr('fill', 'rgba(74,222,128,0.04)').attr('stroke', GREEN).attr('stroke-width', 1.5)
      lbl(580 * s, 56, 'generic/', GREEN, 11)
      ;['EmailService.java', 'AuthService.java', 'PdfService.java'].forEach((t, i) => {
        lbl(580 * s, 80 + i * 22, t, MUTED)
      })
      // Dependency arrows inward
      arrow(460 * s, H / 2, 422 * s, H / 2, BLUE)
      lbl(440 * s, H / 2 - 10, 'depends on', MUTED, 9)
      lbl(W / 2, H - 10, 'Core in its own module — supporting/generic cannot leak in without a visible boundary', MUTED)
    }

    if (step === 4) {
      lbl(W / 2, 18, '15.4 — Cohesive mechanism: algorithm wrapped in named interface', ACCENT)
      // Complex algorithm (left, hidden)
      svg.append('rect').attr('x', 20 * s).attr('y', 42).attr('width', 220 * s).attr('height', 160)
        .attr('rx', 8).attr('fill', BG_CARD).attr('stroke', VIOLET).attr('stroke-width', 1.5)
      lbl(130 * s, 60, 'ShortestRouteCalculator', VIOLET, 10)
      lbl(130 * s, 76, '(Cohesive Mechanism)', VIOLET, 9)
      ;['Dijkstra\'s algorithm', 'Priority queue', 'Graph traversal', 'Edge relaxation', 'Path reconstruction'].forEach((t, i) => {
        lbl(130 * s, 100 + i * 18, t, MUTED, 9)
      })
      arrow(240 * s, H / 2, 290 * s, H / 2, ACCENT)
      lbl(265 * s, H / 2 - 10, 'exposes', GREEN, 9)
      // Domain-clean interface (right)
      svg.append('rect').attr('x', 300 * s).attr('y', 42).attr('width', 360 * s).attr('height', 160)
        .attr('rx', 8).attr('fill', 'rgba(74,222,128,0.05)').attr('stroke', GREEN).attr('stroke-width', 1.5)
      lbl(480 * s, 60, 'DeliveryRoutePlanner', GREEN, 11)
      lbl(480 * s, 76, 'clean domain interface', MUTED, 9)
      ;['plan(Depot, List<Stop>): DeliveryRoute', '← no algorithm details exposed', '← domain stays expressive', '← mechanism is testable separately'].forEach((t, i) => {
        lbl(480 * s, 100 + i * 22, t, MUTED, 9)
      })
      lbl(W / 2, H - 10, 'Cohesive mechanisms hide algorithmic complexity behind domain-meaningful interfaces', MUTED)
    }

    lbl(W / 2, H + 10,
      `Step ${step + 1}/5: ${ ['Mixed domain (no distillation)', 'Three subdomain types', 'Highlighted core', 'Segregated core module', 'Cohesive mechanism'][step] }`,
      MUTED,
    )

    return () => { d3.select(svgRef.current!).selectAll('*').remove() }
  }, [step])

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <svg ref={svgRef} className="w-full" height={280} style={{ background: BG }} />
      <VisualizerControls
        step={step}
        maxSteps={4}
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
