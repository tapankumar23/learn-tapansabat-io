import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../../useAnimationLoop'
import { VisualizerControls } from '../../VisualizerControls'
import type { VisualizerProps } from '../../visualizerRegistry'
import { COLORS } from './dddUtils'

// Steps:
// 0 – Ubiquitous language: business ↔ code alignment
// 1 – Overloaded terms problem (monolith)
// 2 – Four bounded contexts (Sales, Support, Shipping, Billing)
// 3 – Context map (Shared Kernel + Customer-Supplier + ACL)
// 4 – Anti-Corruption Layer: Legacy → ACL → Clean Domain

const BG = COLORS.BG
const BG_CARD = COLORS.BG_CARD
const BORDER = COLORS.BORDER
const TEXT = COLORS.TEXT
const MUTED = COLORS.MUTED
const ACCENT = COLORS.GOLD
const BLUE = COLORS.BLUE
const GREEN = COLORS.GREEN
const VIOLET = COLORS.VIOLET
const RED = COLORS.RED

export function BoundedContextsVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } =
    useAnimationLoop(4)

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const W = svgRef.current.parentElement?.offsetWidth ?? 680
    const H = 260

    function box(
      cx: number,
      cy: number,
      w: number,
      h: number,
      label: string,
      sub: string | null,
      stroke: string,
    ) {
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

    function lbl(x: number, y: number, text: string, color: string = MUTED) {
      svg.append('text').attr('x', x).attr('y', y).attr('text-anchor', 'middle')
        .attr('fill', color).attr('font-size', 10).text(text)
    }

    function arrow(x1: number, y1: number, x2: number, y2: number, color: string, dash?: string) {
      svg.append('line')
        .attr('x1', x1).attr('y1', y1).attr('x2', x2).attr('y2', y2)
        .attr('stroke', color).attr('stroke-width', 1.5)
        .attr('stroke-dasharray', dash ?? 'none')
    }

    const s = W / 700

    if (step === 0) {
      // Ubiquitous language
      lbl(W / 2, 18, '2.1 — Ubiquitous Language: business and code terms aligned', ACCENT)
      box(W / 2 - 200 * s, H / 2, 230 * s, 120, 'Business', '"Customer places Order"', ACCENT)
      box(W / 2 + 200 * s, H / 2, 230 * s, 120, 'Code', 'customer.placeOrder()', BLUE)
      arrow(W / 2 - 82 * s, H / 2, W / 2 + 82 * s, H / 2, ACCENT, '6 4')
      lbl(W / 2, H / 2 - 40, 'Shared Glossary', ACCENT)
      lbl(W / 2, H - 20, 'Shared language removes translation bugs and aligns team reasoning.', MUTED)
    }

    if (step === 1) {
      // Monolith overloaded terms
      lbl(W / 2, 18, '2.2 — Overloaded terms in a monolith create ambiguity', RED)
      box(W / 2, H / 2 - 10, 580 * s, 160, 'Monolith Domain', 'Customer, User, Account, Ticket, Invoice', ACCENT)
      const names = ['Sales Customer', 'Support Customer', 'Billing Customer', 'UserEntity']
      names.forEach((n, i) => {
        box(130 * s + i * 145 * s, H / 2 + 10, 120 * s, 44, n, '', RED)
      })
      lbl(W / 2, H - 20, 'Same word, different meanings → silent breakage across teams', RED)
    }

    if (step === 2) {
      // Four bounded contexts
      lbl(W / 2, 18, '2.3 — Bounded Contexts: each owns its own language', ACCENT)
      const contexts = [
        { label: 'Sales', sub: 'SalesCustomer', color: ACCENT, cx: 100 * s },
        { label: 'Support', sub: 'SupportTicket', color: VIOLET, cx: 270 * s },
        { label: 'Shipping', sub: 'Shipment', color: BLUE, cx: 440 * s },
        { label: 'Billing', sub: 'Invoice', color: GREEN, cx: 610 * s },
      ]
      contexts.forEach(c => {
        box(c.cx, H / 2, 140 * s, 140, c.label + ' Context', c.sub, c.color)
      })
      lbl(W / 2, H - 20, 'Each context has independent language and model boundaries.', MUTED)
    }

    if (step === 3) {
      // Context map
      lbl(W / 2, 18, '2.5 — Context Map: relationship types between contexts', ACCENT)
      box(120 * s, 140, 140 * s, 70, 'Sales', '', ACCENT)
      box(350 * s, 90, 140 * s, 70, 'Billing', '', BLUE)
      box(350 * s, 210, 140 * s, 70, 'Shipping', '', VIOLET)
      box(580 * s, 140, 140 * s, 70, 'Legacy', '', RED)
      // Shared Kernel
      arrow(192 * s, 120, 280 * s, 100, GREEN)
      lbl(240 * s, 94, 'Shared Kernel', GREEN)
      // Customer-Supplier
      arrow(192 * s, 155, 280 * s, 192, BLUE, '6 4')
      lbl(248 * s, 186, 'Customer-Supplier', BLUE)
      // ACL
      arrow(420 * s, 140, 510 * s, 140, RED)
      box(465 * s, 180, 90 * s, 34, 'ACL', '', RED)
      lbl(W / 2, H - 20, 'Context map patterns clarify integration contracts and responsibilities.', MUTED)
    }

    if (step === 4) {
      // Anti-Corruption Layer
      lbl(W / 2, 18, '2.7 — Anti-Corruption Layer: protect clean domain from legacy', RED)
      box(130 * s, H / 2, 170 * s, 150, 'Legacy System', 'codes + tables', RED)
      box(350 * s, H / 2, 130 * s, 72, 'ACL', 'translator', ACCENT)
      box(565 * s, H / 2, 170 * s, 150, 'Clean Domain', 'entities + value objects', GREEN)
      arrow(215 * s, H / 2, 284 * s, H / 2, RED)
      arrow(416 * s, H / 2, 480 * s, H / 2, GREEN)
      lbl(W / 2, H - 20, 'ACL prevents legacy concepts from polluting your core model.', MUTED)
    }

    lbl(W / 2, H + 10,
      `Step ${step + 1}/5: ${ ['Ubiquitous Language', 'Monolith Problem', 'Bounded Contexts', 'Context Map', 'Anti-Corruption Layer'][step] }`,
      MUTED,
    )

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
