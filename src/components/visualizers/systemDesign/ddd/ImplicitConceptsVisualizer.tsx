import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../../useAnimationLoop'
import { VisualizerControls } from '../../VisualizerControls'
import type { VisualizerProps } from '../../visualizerRegistry'
import { COLORS } from './dddUtils'

// Steps:
// 0 – Implicit concept: same condition duplicated in three places
// 1 – Extract: named constraint object
// 2 – Specification pattern: isSatisfiedBy + composability
// 3 – Composing specs with AND / OR / NOT
// 4 – Three uses: validate, select (query), construct

const BG = COLORS.BG
const BG_CARD = COLORS.BG_CARD
const TEXT = COLORS.TEXT
const MUTED = COLORS.MUTED
const ACCENT = COLORS.GOLD
const BLUE = COLORS.BLUE
const GREEN = COLORS.GREEN
const VIOLET = COLORS.VIOLET
const RED = COLORS.RED

export function ImplicitConceptsVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } =
    useAnimationLoop(4)

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const W = svgRef.current.parentElement?.offsetWidth ?? 680
    const H = 260

    function box(cx: number, cy: number, w: number, h: number, label: string, sub: string | null, stroke: string) {
      const g = svg.append('g')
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
      lbl(W / 2, 18, '9.1 — Implicit concept: "lapsed policy" lives only as conditions', RED)
      const places = [
        { cx: 120 * s, label: 'Service A', code: 'if days > 30 ...' },
        { cx: 350 * s, label: 'Report Query', code: 'WHERE days > 30' },
        { cx: 580 * s, label: 'Email Job', code: 'if days > 30 ...' },
      ]
      places.forEach(p => {
        box(p.cx, H / 2, 170 * s, 100, p.label, p.code, RED)
        lbl(p.cx, H / 2 + 30, '30-day threshold', MUTED)
      })
      lbl(W / 2, H - 26, 'Change the threshold → find every conditional in the codebase', RED)
      lbl(W / 2, H - 12, 'Domain experts can\'t point to "lapsed policy" — it has no representation', MUTED)
    }

    if (step === 1) {
      lbl(W / 2, 18, '9.2 — Extract: make the concept explicit with a name', ACCENT)
      // Before (left, faded)
      svg.append('g').style('opacity', 0.35).call(g => {
        g.append('rect').attr('x', 20 * s).attr('y', 50).attr('width', 180 * s).attr('height', 160)
          .attr('rx', 8).attr('fill', BG_CARD).attr('stroke', RED).attr('stroke-width', 1)
        g.append('text').attr('x', 110 * s).attr('y', 72).attr('text-anchor', 'middle')
          .attr('fill', RED).attr('font-size', 10).text('Scattered condition')
        ;['if (days > 30)', '// lapsed check', 'WHERE days > 30', 'magic number 30'].forEach((t, i) => {
          g.append('text').attr('x', 110 * s).attr('y', 95 + i * 22)
            .attr('text-anchor', 'middle').attr('fill', MUTED).attr('font-size', 9).text(t)
        })
      })
      arrow(215 * s, H / 2, 305 * s, H / 2, ACCENT)
      lbl(260 * s, H / 2 - 10, 'extract', GREEN)
      // After (right, explicit)
      svg.append('rect')
        .attr('x', 310 * s).attr('y', 50).attr('width', 360 * s).attr('height', 160)
        .attr('rx', 8).attr('fill', 'rgba(74,222,128,0.06)')
        .attr('stroke', GREEN).attr('stroke-width', 1.5)
      lbl(490 * s, 68, 'LapsedPolicySpecification', GREEN)
      ;['isSatisfiedBy(Policy): boolean', 'threshold: 30 days', 'single definition', 'named in domain language'].forEach((t, i) => {
        lbl(490 * s, 92 + i * 22, t, MUTED)
      })
      lbl(W / 2, H - 10, 'One named concept replaces every scattered conditional', MUTED)
    }

    if (step === 2) {
      lbl(W / 2, 18, '9.3 — Specification: predicate object with isSatisfiedBy', ACCENT)
      box(W / 2, 90, 380 * s, 80, 'Specification<T>', '«interface»', BLUE)
      lbl(W / 2, 80, '«interface»', BLUE)
      ;['+ isSatisfiedBy(T candidate): boolean', '+ and(Specification<T>): Specification<T>', '+ or(Specification<T>): Specification<T>', '+ not(): Specification<T>'].forEach((t, i) => {
        lbl(W / 2, 100 + i * 16, t, MUTED)
      })
      box(200 * s, 195, 180 * s, 44, 'LapsedPolicy', 'days > 30', VIOLET)
      box(500 * s, 195, 180 * s, 44, 'SeniorCustomer', 'age >= 65', GREEN)
      arrow(W / 2 - 100 * s, 130, 200 * s, 173, VIOLET)
      arrow(W / 2 + 100 * s, 130, 500 * s, 173, GREEN)
      lbl(W / 2, H - 10, 'Each spec is independently testable and named in domain language', MUTED)
    }

    if (step === 3) {
      lbl(W / 2, 18, '9.4 — Composing specifications with AND / OR / NOT', ACCENT)
      box(130 * s, 90, 170 * s, 44, 'SeniorCustomer', 'age >= 65', GREEN)
      box(350 * s, 90, 170 * s, 44, 'LoyalCustomer', 'years >= 5', BLUE)
      box(570 * s, 90, 170 * s, 44, 'ActiveAccount', 'not suspended', VIOLET)
      arrow(215 * s, 90, 260 * s, 135, ACCENT)
      arrow(350 * s, 112, 350 * s, 135, ACCENT)
      arrow(485 * s, 90, 440 * s, 135, ACCENT)
      box(350 * s, 165, 340 * s, 44, 'eligible', 'SeniorCustomer.and(Loyal).and(Active)', ACCENT)
      arrow(350 * s, 187, 350 * s, 210, GREEN)
      box(350 * s, 230, 300 * s, 34, 'if (eligible.isSatisfiedBy(customer))', '', GREEN)
      lbl(W / 2, H - 6, 'Complex rules built from simple named building blocks — each independently testable', MUTED)
    }

    if (step === 4) {
      lbl(W / 2, 18, '9.5 — Three uses: validate, select (query), construct', ACCENT)
      box(W / 2, 70, 280 * s, 40, 'EligibleForDiscount', '«Specification»', ACCENT)
      // Validate
      box(130 * s, 170, 160 * s, 60, 'Validation', 'isSatisfiedBy(c)', GREEN)
      // Select
      box(350 * s, 170, 160 * s, 60, 'Selection', 'customers.filter(spec)', BLUE)
      // Construct
      box(570 * s, 170, 160 * s, 60, 'Construction', 'Factory.satisfying(spec)', VIOLET)
      arrow(W / 2 - 90 * s, 90, 130 * s, 140, GREEN)
      arrow(W / 2, 90, 350 * s, 140, BLUE)
      arrow(W / 2 + 90 * s, 90, 570 * s, 140, VIOLET)
      lbl(W / 2, H - 10, 'Same rule object used for validation, DB queries, and test data creation', MUTED)
    }

    lbl(W / 2, H + 10,
      `Step ${step + 1}/5: ${ ['Scattered implicit concept', 'Extract named constraint', 'Specification interface', 'Composing specifications', 'Three uses of Specification'][step] }`,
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
