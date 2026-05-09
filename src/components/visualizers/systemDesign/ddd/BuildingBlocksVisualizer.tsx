import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../../useAnimationLoop'
import { VisualizerControls } from '../../VisualizerControls'
import type { VisualizerProps } from '../../visualizerRegistry'
import { COLORS } from './dddUtils'

// Steps:
// 0 – Entity box (Order, id-based identity)
// 1 – Value Object box (Money, attribute equality)
// 2 – Aggregate root (Order root containing LineItems + Money)
// 3 – Domain Service bridging two aggregates
// 4 – Factory producing the aggregate

const BG = COLORS.BG
const BG_CARD = COLORS.BG_CARD
const BORDER = COLORS.BORDER
const TEXT = COLORS.TEXT
const MUTED = COLORS.MUTED
const ACCENT = '#58a6ff'
const GREEN = '#3fb950'
const ORANGE = COLORS.ORANGE
const VIOLET = COLORS.VIOLET
const RED = COLORS.RED

export function BuildingBlocksVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } =
    useAnimationLoop(4)

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const W = svgRef.current.parentElement?.offsetWidth ?? 680
    const H = 260

    // helper: draw rounded rect with label + optional sub-label
    function box(
      cx: number,
      cy: number,
      w: number,
      h: number,
      label: string,
      sub: string | null,
      stroke: string,
      opacity = 1,
    ) {
      const g = svg.append('g').style('opacity', opacity)
      g.append('rect')
        .attr('x', cx - w / 2)
        .attr('y', cy - h / 2)
        .attr('width', w)
        .attr('height', h)
        .attr('rx', 8)
        .attr('fill', BG_CARD)
        .attr('stroke', stroke)
        .attr('stroke-width', 1.5)
      g.append('text')
        .attr('x', cx)
        .attr('y', sub ? cy - 4 : cy + 4)
        .attr('text-anchor', 'middle')
        .attr('fill', TEXT)
        .attr('font-size', 11)
        .attr('font-family', 'JetBrains Mono, monospace')
        .text(label)
      if (sub) {
        g.append('text')
          .attr('x', cx)
          .attr('y', cy + 11)
          .attr('text-anchor', 'middle')
          .attr('fill', MUTED)
          .attr('font-size', 9)
          .text(sub)
      }
      return g
    }

    function lbl(x: number, y: number, text: string, color: string = MUTED) {
      svg.append('text').attr('x', x).attr('y', y).attr('text-anchor', 'middle')
        .attr('fill', color).attr('font-size', 10).text(text)
    }

    function arrow(x1: number, y1: number, x2: number, y2: number, color: string = BORDER) {
      svg.append('line')
        .attr('x1', x1).attr('y1', y1).attr('x2', x2).attr('y2', y2)
        .attr('stroke', color).attr('stroke-width', 1.5)
    }

    const scale = W / 700

    if (step === 0) {
      // Entity: Order
      lbl(W / 2, 20, '1.2 — Entity (defined by identity, not attributes)', ACCENT)
      box(W / 2 - 160 * scale, H / 2, 200 * scale, 130, 'Order', 'id: UUID-001', GREEN)
      box(W / 2 + 140 * scale, H / 2, 200 * scale, 130, 'Order', 'id: UUID-002', GREEN)
      lbl(W / 2 - 160 * scale, H / 2 + 80, 'name: "Alice"', MUTED)
      lbl(W / 2 + 140 * scale, H / 2 + 80, 'name: "Alice"', MUTED)
      lbl(W / 2, H - 20, 'Same name, DIFFERENT identity → two distinct entities', RED)
    }

    if (step === 1) {
      // Value Object: Money
      lbl(W / 2, 20, '1.3 — Value Object (equality by attributes, immutable)', ACCENT)
      box(W / 2 - 150 * scale, H / 2, 180 * scale, 120, 'Money', 'amount:50, currency:USD', ORANGE)
      box(W / 2 + 150 * scale, H / 2, 180 * scale, 120, 'Money', 'amount:50, currency:USD', ORANGE)
      lbl(W / 2, H / 2 + 70, '50 USD  ==  50 USD  ✓  (replace, never mutate)', GREEN)
      lbl(W / 2, H - 20, 'Value Objects have no identity — attributes define equality', MUTED)
    }

    if (step === 2) {
      // Aggregate: Order root containing LineItems + Money
      lbl(W / 2, 20, '1.5 — Aggregate (cluster with root enforcing invariants)', ACCENT)
      // outer aggregate boundary
      svg.append('rect')
        .attr('x', W / 2 - 270 * scale)
        .attr('y', 40)
        .attr('width', 540 * scale)
        .attr('height', H - 60)
        .attr('rx', 12)
        .attr('fill', 'rgba(88,166,255,0.05)')
        .attr('stroke', ACCENT)
        .attr('stroke-width', 1.5)
        .attr('stroke-dasharray', '6 4')
      lbl(W / 2 - 230 * scale, 35, 'Order Aggregate', ACCENT)
      box(W / 2, 110, 140 * scale, 60, 'Order', 'Aggregate Root', GREEN, 1)
      box(W / 2 - 170 * scale, 190, 130 * scale, 44, 'LineItem', 'qty, price', MUTED)
      box(W / 2 + 170 * scale, 190, 130 * scale, 44, 'Money', 'total VO', ORANGE)
      arrow(W / 2, 140, W / 2 - 170 * scale, 168, MUTED)
      arrow(W / 2, 140, W / 2 + 170 * scale, 168, ORANGE)
      lbl(W / 2, H - 8, 'All external refs → root only. Invariants enforced inside.', MUTED)
    }

    if (step === 3) {
      // Domain Service bridging two aggregates
      lbl(W / 2, 20, '1.7 — Domain Service (logic that spans multiple entities)', ACCENT)
      box(W / 2 - 230 * scale, H / 2, 160 * scale, 100, 'Order Aggregate', 'Root: Order', GREEN)
      box(W / 2, H / 2, 180 * scale, 80, 'CurrencyExchangeService', 'stateless domain svc', VIOLET)
      box(W / 2 + 230 * scale, H / 2, 160 * scale, 100, 'Pricing Aggregate', 'Root: PriceList', ORANGE)
      arrow(W / 2 - 150 * scale, H / 2, W / 2 - 90 * scale, H / 2, VIOLET)
      arrow(W / 2 + 90 * scale, H / 2, W / 2 + 150 * scale, H / 2, VIOLET)
      lbl(W / 2, H - 20, 'Service holds no state — aggregates carry the data', MUTED)
    }

    if (step === 4) {
      // Factory
      lbl(W / 2, 20, '1.8 — Factory (encapsulates complex aggregate construction)', ACCENT)
      box(W / 2 - 200 * scale, H / 2, 160 * scale, 90, 'OrderFactory', '.create(dto)', ACCENT)
      box(W / 2 + 180 * scale, H / 2, 200 * scale, 130, 'Order Aggregate', 'always valid on creation', GREEN)
      arrow(W / 2 - 120 * scale, H / 2, W / 2 + 80 * scale, H / 2, GREEN)
      lbl(W / 2, H / 2 + 85, 'Client code stays clean — construction logic stays in factory', MUTED)
      lbl(W / 2, H - 10, 'Factories ensure aggregates are always constructed in a valid state', MUTED)
    }

    // step label
    const labels = [
      'Entity — identity-based equality',
      'Value Object — attribute-based equality',
      'Aggregate — cluster with a single root',
      'Domain Service — stateless cross-entity logic',
      'Factory — encapsulate construction complexity',
    ]
    svg.append('text').attr('x', W / 2).attr('y', H + 10)
      .attr('text-anchor', 'middle').attr('fill', MUTED).attr('font-size', 10)
      .text(`Step ${step + 1}/5: ${labels[step]}`)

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
