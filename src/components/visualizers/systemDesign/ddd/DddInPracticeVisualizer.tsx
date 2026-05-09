import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../../useAnimationLoop'
import { VisualizerControls } from '../../VisualizerControls'
import type { VisualizerProps } from '../../visualizerRegistry'
import { COLORS } from './dddUtils'

// Steps:
// 0 – Strategic vs Tactical DDD
// 1 – Subdomains: Core / Supporting / Generic
// 2 – DDD in code: ubiquitous language → folder layout
// 3 – Repository: domain interface → infra adapter
// 4 – Real-world e-commerce chain (Catalog→Order→Payment→Customer)

const BG = COLORS.BG
const BG_CARD = COLORS.BG_CARD
const MUTED = COLORS.MUTED
const TEXT = COLORS.TEXT
const ACCENT = '#f472b6'
const BLUE = COLORS.BLUE
const GREEN = COLORS.GREEN
const ORANGE = COLORS.ORANGE
const GOLD = COLORS.GOLD
const VIOLET = COLORS.VIOLET

export function DddInPracticeVisualizer(_props: VisualizerProps) {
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
      g.append('rect').attr('x', cx - w / 2).attr('y', cy - h / 2).attr('width', w).attr('height', h)
        .attr('rx', 8).attr('fill', BG_CARD).attr('stroke', stroke).attr('stroke-width', 1.5)
      g.append('text').attr('x', cx).attr('y', sub ? cy - 4 : cy + 4)
        .attr('text-anchor', 'middle').attr('fill', TEXT).attr('font-size', 11)
        .attr('font-family', 'JetBrains Mono, monospace').text(label)
      if (sub) {
        g.append('text').attr('x', cx).attr('y', cy + 11)
          .attr('text-anchor', 'middle').attr('fill', MUTED).attr('font-size', 9).text(sub)
      }
      return g
    }

    function lbl(x: number, y: number, text: string, color: string = MUTED) {
      svg.append('text').attr('x', x).attr('y', y).attr('text-anchor', 'middle')
        .attr('fill', color).attr('font-size', 10).text(text)
    }

    function arrow(x1: number, y1: number, x2: number, y2: number, color: string, dash?: string) {
      svg.append('line').attr('x1', x1).attr('y1', y1).attr('x2', x2).attr('y2', y2)
        .attr('stroke', color).attr('stroke-width', 1.5).attr('stroke-dasharray', dash ?? 'none')
    }

    const s = W / 700

    if (step === 0) {
      // Strategic vs Tactical DDD
      lbl(W / 2, 18, '5.1 — Strategic vs Tactical DDD', ACCENT)
      box(200 * s, H / 2, 260 * s, 160, 'Strategic DDD', 'Bounded Contexts, Context Map', ACCENT)
      box(500 * s, H / 2, 260 * s, 160, 'Tactical DDD', 'Entities, VOs, Aggregates, Events', BLUE)
      arrow(330 * s, H / 2, 370 * s, H / 2, ACCENT, '6 4')
      lbl(W / 2, H / 2 + 62, 'Strategic defines WHERE; Tactical defines HOW', MUTED)
      lbl(W / 2, H - 14, 'Strategic decisions define context boundaries; tactical patterns implement them.', MUTED)
    }

    if (step === 1) {
      // Subdomains
      lbl(W / 2, 18, '5.2 — Subdomains: Core, Supporting, Generic', ACCENT)
      box(160 * s, H / 2, 180 * s, 170, 'Core Domain', 'highest leverage', GOLD)
      box(350 * s, H / 2, 180 * s, 170, 'Supporting', 'needed capabilities', BLUE)
      box(540 * s, H / 2, 180 * s, 170, 'Generic', 'buy vs build', MUTED)
      lbl(160 * s, H / 2 + 72, 'Invest most effort here', GOLD)
      lbl(350 * s, H / 2 + 72, 'Custom but secondary', BLUE)
      lbl(540 * s, H / 2 + 72, 'Off-the-shelf OK', MUTED)
      lbl(W / 2, H - 14, 'Invest most in core domain; avoid over-modeling commodity features.', MUTED)
    }

    if (step === 2) {
      // DDD code structure: ubiquitous language → folder layout
      lbl(W / 2, 18, '5.3 — Ubiquitous Language → Code: folder and naming conventions', ACCENT)
      box(W / 2, H / 2 - 10, 540 * s, 170, 'domain/', 'entities/ valueObjects/ services/ events/ aggregates/', ACCENT)
      const files = [
        ['Order.ts', 165 * s],
        ['Money.ts', 295 * s],
        ['CurrencyExchangeSvc.ts', 430 * s],
        ['OrderPlacedEvent.ts', 560 * s],
      ]
      files.forEach(([name, cx]) => {
        box(cx as number, H / 2 + 15, 120 * s, 42, name as string, '', BLUE)
      })
      lbl(W / 2, H - 14, 'Clear folder and naming conventions preserve model clarity over time.', MUTED)
    }

    if (step === 3) {
      // Repository pattern
      lbl(W / 2, 18, '5.4 — Repository: domain interface wired to infra adapter', ACCENT)
      box(190 * s, H / 2, 250 * s, 150, 'Domain Layer', 'OrderRepository interface', ACCENT)
      box(510 * s, H / 2, 250 * s, 150, 'Infrastructure', 'JpaOrderRepositoryAdapter', BLUE)
      arrow(315 * s, H / 2, 385 * s, H / 2, GREEN, '6 4')
      lbl(W / 2, H / 2 - 62, 'DI wiring', GREEN)
      lbl(W / 2, H - 14, 'Domain depends on abstraction; infrastructure provides concrete persistence.', MUTED)
    }

    if (step === 4) {
      // Real-world e-commerce chain
      lbl(W / 2, 18, '5.7 — Real-World E-Commerce: cross-context chain on Place Order', ACCENT)
      const contexts = [
        { label: 'Catalog', color: BLUE,   cx: 100 * s },
        { label: 'Order',   color: ACCENT, cx: 270 * s },
        { label: 'Payment', color: GOLD,   cx: 440 * s },
        { label: 'Customer',color: GREEN,  cx: 610 * s },
      ]
      contexts.forEach(c => box(c.cx, H / 2, 140 * s, 80, c.label, '', c.color))
      arrow(170 * s, H / 2, 200 * s, H / 2, COLORS.BORDER)
      arrow(340 * s, H / 2, 370 * s, H / 2, COLORS.BORDER)
      arrow(510 * s, H / 2, 540 * s, H / 2, COLORS.BORDER)
      lbl(W / 2, H / 2 + 70, 'OrderPlaced → PaymentCaptured → LoyaltyUpdated', VIOLET)
      lbl(W / 2, H - 14, 'Business flow spans many contexts through event-driven contracts.', MUTED)
    }

    const stepLabels = [
      'Strategic vs Tactical DDD',
      'Subdomains (Core/Supporting/Generic)',
      'Ubiquitous Language → Code',
      'Repository Pattern',
      'Real-World E-Commerce Chain',
    ]
    lbl(W / 2, H + 10, `Step ${step + 1}/5: ${stepLabels[step]}`, MUTED)

    return () => {
      d3.select(svgRef.current!).selectAll('*').remove()
    }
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
