import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../../useAnimationLoop'
import { VisualizerControls } from '../../VisualizerControls'
import type { VisualizerProps } from '../../visualizerRegistry'
import { COLORS } from './dddUtils'

// Steps:
// 0 – Rigid design: opaque names + side effects mixed
// 1 – Intention-revealing interfaces: names express domain purpose
// 2 – Side-effect-free functions: query vs command separation
// 3 – Closure of operations: Money → Money → Money chain
// 4 – Declarative design: the end goal

const BG = COLORS.BG
const BG_CARD = COLORS.BG_CARD
const TEXT = COLORS.TEXT
const MUTED = COLORS.MUTED
const ACCENT = COLORS.GOLD
const BLUE = COLORS.BLUE
const GREEN = COLORS.GREEN
const VIOLET = COLORS.VIOLET
const RED = COLORS.RED

export function SuppleDesignVisualizer(_props: VisualizerProps) {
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
      lbl(W / 2, 18, '10.0 — Rigid design: opaque names + side effects hidden inside', RED)
      box(200 * s, 100, 240 * s, 60, 'processAmount(x, flag)', '«rigid»', RED)
      box(500 * s, 100, 200 * s, 60, 'calc(o)', '«rigid»', RED)
      lbl(200 * s, 148, 'What does flag do? Must read implementation', RED, 9)
      lbl(500 * s, 148, 'What does calc compute? Unknown', RED, 9)
      lbl(W / 2, 190, '⚠ Modifies state AND returns value — caller can\'t know what to expect', MUTED)
      lbl(W / 2, 210, '⚠ Every call requires reading implementation — rigid, unsafe to compose', MUTED)
      lbl(W / 2, H - 10, 'Rigid design: callers must read bodies; side effects lurk inside methods', RED)
    }

    if (step === 1) {
      lbl(W / 2, 18, '10.1 — Intention-revealing interfaces: names express domain purpose', ACCENT)
      // Before
      svg.append('g').style('opacity', 0.4).call(g => {
        g.append('rect').attr('x', 20 * s).attr('y', 40).attr('width', 220 * s).attr('height', 70)
          .attr('rx', 8).attr('fill', BG_CARD).attr('stroke', RED).attr('stroke-width', 1)
        g.append('text').attr('x', 130 * s).attr('y', 62).attr('text-anchor', 'middle')
          .attr('fill', RED).attr('font-size', 10).text('processAmount(x, flag)')
        g.append('text').attr('x', 130 * s).attr('y', 82).attr('text-anchor', 'middle')
          .attr('fill', MUTED).attr('font-size', 9).text('mechanism-revealing')
      })
      arrow(252 * s, 80, 320 * s, 80, ACCENT)
      lbl(285 * s, 72, 'rename', GREEN)
      // After
      svg.append('rect').attr('x', 330 * s).attr('y', 40).attr('width', 330 * s).attr('height', 140)
        .attr('rx', 8).attr('fill', 'rgba(74,222,128,0.06)').attr('stroke', GREEN).attr('stroke-width', 1.5)
      lbl(495 * s, 58, 'Intention-Revealing', GREEN)
      ;['applyDiscount(Percentage)', 'applyLoyaltyReward(Customer)', 'calculateTax(Region)', 'roundToCents()'].forEach((t, i) => {
        lbl(495 * s, 82 + i * 22, t, MUTED)
      })
      lbl(W / 2, H - 24, 'Caller understands what the method does from its name alone', GREEN)
      lbl(W / 2, H - 10, 'No need to read the implementation — safe to compose without surprises', MUTED)
    }

    if (step === 2) {
      lbl(W / 2, 18, '10.2 — Side-effect-free functions: queries separate from commands', ACCENT)
      // Queries (left)
      svg.append('rect').attr('x', 20 * s).attr('y', 42).attr('width', 270 * s).attr('height', 155)
        .attr('rx', 8).attr('fill', 'rgba(74,222,128,0.05)').attr('stroke', GREEN).attr('stroke-width', 1.5)
      lbl(155 * s, 60, 'Functions (Queries)', GREEN)
      lbl(155 * s, 74, 'return value · no side effects · composable', MUTED, 9)
      ;['isLapsed(): boolean', 'calculateTotal(): Money', 'getDiscount(): Percentage', 'estimateDelivery(): Date'].forEach((t, i) => {
        lbl(155 * s, 100 + i * 22, t, BLUE)
      })
      // Commands (right)
      svg.append('rect').attr('x', 410 * s).attr('y', 42).attr('width', 270 * s).attr('height', 155)
        .attr('rx', 8).attr('fill', 'rgba(251,146,60,0.05)').attr('stroke', ACCENT).attr('stroke-width', 1.5)
      lbl(545 * s, 60, 'Commands (Procedures)', ACCENT)
      lbl(545 * s, 74, 'modify state · ideally return void', MUTED, 9)
      ;['place(): void', 'cancel(): void', 'applyDiscount(): void', 'ship(): void'].forEach((t, i) => {
        lbl(545 * s, 100 + i * 22, t, VIOLET)
      })
      lbl(W / 2, H - 10, 'Separate queries from commands — functions are safe to call and compose freely', MUTED)
    }

    if (step === 3) {
      lbl(W / 2, 18, '10.3 — Closure of operations: Money → Money chain', ACCENT)
      const steps2 = [
        { cx: 80 * s, label: 'Money.of(10,USD)', color: BLUE },
        { cx: 240 * s, label: '.minus(discount)', color: GREEN },
        { cx: 400 * s, label: '.plus(tax)', color: GREEN },
        { cx: 560 * s, label: '.roundToCents()', color: GREEN },
        { cx: 660 * s, label: '= Money', color: ACCENT },
      ]
      steps2.forEach((n, i) => {
        box(n.cx, H / 2 - 30, 130 * s, 40, n.label, i > 0 ? 'Money → Money' : 'Money', n.color)
        if (i < steps2.length - 1) {
          arrow(n.cx + 65 * s, H / 2 - 30, steps2[i + 1].cx - 65 * s, H / 2 - 30, ACCENT)
        }
      })
      lbl(W / 2, H / 2 + 20, 'Each operation stays within the Money type — no foreign types introduced', MUTED)
      // Contrast: bad
      svg.append('rect').attr('x', 20 * s).attr('y', H / 2 + 35).attr('width', 640 * s).attr('height', 40)
        .attr('rx', 6).attr('fill', 'rgba(248,113,113,0.06)').attr('stroke', RED).attr('stroke-width', 1)
      lbl(W / 2, H / 2 + 50, 'vs BigDecimal amt = order.getPrice() * (1 - 0.15)  ← breaks domain language', RED, 9)
      lbl(W / 2, H / 2 + 65, 'closure lost: BigDecimal carries no domain meaning', MUTED, 9)
      lbl(W / 2, H - 10, 'Operations on a type that return the same type enable fluent, readable composition', MUTED)
    }

    if (step === 4) {
      lbl(W / 2, 18, '10.4 — Declarative design: the destination all patterns lead toward', ACCENT)
      // Procedural (left)
      svg.append('rect').attr('x', 15 * s).attr('y', 38).attr('width', 280 * s).attr('height', 170)
        .attr('rx', 8).attr('fill', 'rgba(248,113,113,0.05)').attr('stroke', RED).attr('stroke-width', 1.5)
      lbl(155 * s, 56, 'Procedural (rigid)', RED)
      ;['if (age >= 65', '  && years >= 5) {', '  double d = 0.15;', '  price = price*(1-d);', '}'].forEach((t, i) => {
        svg.append('text').attr('x', 30 * s).attr('y', 80 + i * 20)
          .attr('fill', MUTED).attr('font-size', 10)
          .attr('font-family', 'JetBrains Mono, monospace').text(t)
      })
      // Declarative (right)
      svg.append('rect').attr('x', 405 * s).attr('y', 38).attr('width', 275 * s).attr('height', 170)
        .attr('rx', 8).attr('fill', 'rgba(74,222,128,0.05)').attr('stroke', GREEN).attr('stroke-width', 1.5)
      lbl(543 * s, 56, 'Declarative (supple)', GREEN)
      ;['if (seniorLoyal', '  .isSatisfiedBy(c)) {', '  price = price', '    .applyDiscount(', '      SENIOR_RATE);', '}'].forEach((t, i) => {
        svg.append('text').attr('x', 418 * s).attr('y', 80 + i * 20)
          .attr('fill', MUTED).attr('font-size', 10)
          .attr('font-family', 'JetBrains Mono, monospace').text(t)
      })
      arrow(300 * s, H / 2, 400 * s, H / 2, ACCENT)
      lbl(350 * s, H / 2 - 10, 'refactor', GREEN)
      lbl(W / 2, H - 10, 'Supple design patterns accumulate into code that reads like the domain itself', MUTED)
    }

    lbl(W / 2, H + 10,
      `Step ${step + 1}/5: ${ ['Rigid design problems', 'Intention-Revealing Interfaces', 'Side-Effect-Free Functions', 'Closure of Operations', 'Declarative Design'][step] }`,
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
