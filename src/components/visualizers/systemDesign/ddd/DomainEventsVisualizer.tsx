import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../../useAnimationLoop'
import { VisualizerControls } from '../../VisualizerControls'
import type { VisualizerProps } from '../../visualizerRegistry'
import { COLORS } from './dddUtils'

// Steps:
// 0 – What is a domain event? (Aggregate → Event Bus)
// 1 – OrderPlaced fan-out (Order → EventBus → Shipping/Billing/Notification)
// 2 – Event Storming timeline (Commands → Events on a timeline)
// 3 – Aggregate state machine (Draft→Submitted→Paid→Shipped→Delivered)
// 4 – Eventual consistency window between two contexts

const BG = COLORS.BG
const BG_CARD = COLORS.BG_CARD
const MUTED = COLORS.MUTED
const TEXT = COLORS.TEXT
const ACCENT = COLORS.VIOLET
const BLUE = COLORS.BLUE
const GREEN = COLORS.GREEN
const ORANGE = COLORS.ORANGE
const GOLD = COLORS.GOLD

export function DomainEventsVisualizer(_props: VisualizerProps) {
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
      // Domain event intro
      lbl(W / 2, 18, '3.1 — Domain Event: immutable fact that happened in the domain', ACCENT)
      box(170 * s, H / 2, 210 * s, 120, 'Order Aggregate', 'raise(OrderPlaced)', ACCENT)
      box(510 * s, H / 2, 210 * s, 120, 'Event Bus', 'dispatch immutable facts', BLUE)
      arrow(275 * s, H / 2, 405 * s, H / 2, ACCENT, '6 4')
      lbl(W / 2, H / 2 - 46, '{ eventType: OrderPlaced, orderId, ts }', ACCENT)
      lbl(W / 2, H - 20, 'Events capture past business truth and should never be mutated.', MUTED)
    }

    if (step === 1) {
      // OrderPlaced fan-out
      lbl(W / 2, 18, '3.2 — OrderPlaced Event: fan-out to multiple handlers', ACCENT)
      box(120 * s, 135, 170 * s, 90, 'Order', 'validated + placed', ACCENT)
      box(330 * s, 135, 130 * s, 80, 'EventBus', '', BLUE)
      box(520 * s, 75, 170 * s, 64, 'Shipping', '', GREEN)
      box(520 * s, 135, 170 * s, 64, 'Billing', '', GOLD)
      box(520 * s, 195, 170 * s, 64, 'Notification', '', ORANGE)
      arrow(205 * s, 135, 265 * s, 135, ACCENT)
      arrow(395 * s, 118, 435 * s, 83, BLUE)
      arrow(395 * s, 135, 435 * s, 135, BLUE)
      arrow(395 * s, 152, 435 * s, 187, BLUE)
      lbl(W / 2, H - 10, 'One event drives independent workflows in billing, shipping, notification.', MUTED)
    }

    if (step === 2) {
      // Event Storming timeline
      lbl(W / 2, 18, '3.3 — Event Storming: timeline of commands and events', ACCENT)
      arrow(60 * s, 140, 640 * s, 140, COLORS.BORDER)
      const evts = ['OrderPlaced', 'PaymentReceived', 'OrderShipped', 'Delivered']
      evts.forEach((e, i) => {
        const cx = 115 * s + i * 155 * s
        box(cx, 100, 120 * s, 44, e, 'event', ORANGE)
        box(cx, 184, 120 * s, 36, 'Command', 'causes event', BLUE)
        arrow(cx, 162, cx, 148, MUTED)
      })
      lbl(W / 2, H - 10, 'Event storming reveals process flow and hidden domain decisions.', MUTED)
    }

    if (step === 3) {
      // State machine
      lbl(W / 2, 18, '3.4 — Aggregate state transitions emit domain events', ACCENT)
      const states = ['Draft', 'Submitted', 'Paid', 'Shipped', 'Delivered']
      states.forEach((n, i) => {
        box(75 * s + i * 130 * s, H / 2, 105 * s, 56, n, '', ACCENT)
        if (i > 0) {
          arrow(75 * s + (i - 1) * 130 * s + 52 * s, H / 2, 75 * s + i * 130 * s - 52 * s, H / 2, BLUE)
          lbl(75 * s + (i - 1) * 130 * s + 77 * s, H / 2 - 12, `E${i}`, ORANGE)
        }
      })
      lbl(W / 2, H - 10, 'Aggregate state changes produce explicit events for history and integration.', MUTED)
    }

    if (step === 4) {
      // Eventual consistency
      lbl(W / 2, 18, '3.6 — Eventual Consistency: brief out-of-sync window between contexts', ACCENT)
      box(170 * s, H / 2, 190 * s, 120, 'Sales Context', 'T1 emits event', ACCENT)
      box(530 * s, H / 2, 190 * s, 120, 'Shipping Context', 'T2 consumes event', BLUE)
      arrow(265 * s, H / 2, 435 * s, H / 2, GOLD, '7 5')
      lbl(W / 2, H / 2 - 46, 'Consistency window', GOLD)
      lbl(W / 2, H - 20, 'Distributed contexts may be briefly out of sync until events are consumed.', MUTED)
    }

    const stepLabels = [
      'Domain Event basics',
      'OrderPlaced fan-out',
      'Event Storming timeline',
      'State machine transitions',
      'Eventual consistency',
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
