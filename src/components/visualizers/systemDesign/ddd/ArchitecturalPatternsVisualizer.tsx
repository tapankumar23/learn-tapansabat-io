import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../../useAnimationLoop'
import { VisualizerControls } from '../../VisualizerControls'
import type { VisualizerProps } from '../../visualizerRegistry'
import { COLORS } from './dddUtils'

// Steps:
// 0 – Hexagonal architecture: domain at center, ports/adapters around
// 1 – Ports (interfaces): domain contracts
// 2 – Adapters (implementations): swappable
// 3 – CQRS split: command side vs query side
// 4 – Event Sourcing: append-only event log vs traditional row

const BG = COLORS.BG
const BG_CARD = COLORS.BG_CARD
const MUTED = COLORS.MUTED
const TEXT = COLORS.TEXT
const ACCENT = '#38bdf8'
const BLUE = COLORS.BLUE
const GREEN = COLORS.GREEN
const ORANGE = COLORS.ORANGE
const VIOLET = COLORS.VIOLET

export function ArchitecturalPatternsVisualizer(_props: VisualizerProps) {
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
      // Hexagonal architecture
      lbl(W / 2, 18, '4.1 — Hexagonal Architecture: domain at center, adapters around', ACCENT)
      // hexagon polygon
      const cx = W / 2, cy = H / 2
      const rx = 120 * s, ry = 100 * s
      const pts = [0, 1, 2, 3, 4, 5].map(i => {
        const angle = (Math.PI / 3) * i - Math.PI / 2
        return `${cx + rx * Math.cos(angle)},${cy + ry * Math.sin(angle)}`
      }).join(' ')
      svg.append('polygon').attr('points', pts)
        .attr('fill', 'rgba(56,189,248,0.1)').attr('stroke', ACCENT).attr('stroke-width', 2)
      lbl(cx, cy - 6, 'Domain', ACCENT)
      lbl(cx, cy + 10, '(pure logic)', MUTED)
      // ports on left
      box(90 * s, 100, 140 * s, 44, 'RepositoryPort', '', BLUE)
      box(90 * s, 155, 140 * s, 44, 'PaymentPort', '', BLUE)
      box(90 * s, 210, 140 * s, 44, 'NotificationPort', '', BLUE)
      // adapters on right
      box(590 * s, 115, 160 * s, 48, 'REST Controller', '', ORANGE)
      box(590 * s, 195, 160 * s, 48, 'Command Handler', '', ORANGE)
      lbl(W / 2, H - 14, 'Keep the domain independent from frameworks and infrastructure.', MUTED)
    }

    if (step === 1) {
      // Ports
      lbl(W / 2, 18, '4.2 — Ports (Interfaces): domain contracts only', ACCENT)
      box(W / 2, H / 2, 540 * s, 150, 'interface OrderRepository', 'findById(id): Order | null  •  save(order): void', ACCENT)
      lbl(W / 2, H / 2 + 65, 'Domain depends on interface only — no DB knowledge here', MUTED)
      lbl(W / 2, H - 14, 'Ports define required capabilities while hiding implementation technology.', MUTED)
    }

    if (step === 2) {
      // Adapters
      lbl(W / 2, 18, '4.3 — Adapters: swappable implementations of ports', ACCENT)
      box(180 * s, H / 2, 200 * s, 120, 'Port', 'OrderRepository', ACCENT)
      box(460 * s, 95, 200 * s, 66, 'MySQL Adapter', '', GREEN)
      box(460 * s, 185, 200 * s, 66, 'PostgreSQL Adapter', '', BLUE)
      arrow(280 * s, H / 2 - 22, 360 * s, 95, GREEN)
      arrow(280 * s, H / 2 + 22, 360 * s, 185, BLUE, '6 4')
      lbl(W / 2, H - 14, 'Adapters are replaceable; domain behavior remains unchanged.', MUTED)
    }

    if (step === 3) {
      // CQRS
      lbl(W / 2, 18, '4.4 — CQRS: Command side writes, Query side reads', ACCENT)
      box(180 * s, H / 2, 250 * s, 180, 'Command Side', 'validate + enforce invariants', ORANGE)
      box(520 * s, H / 2, 250 * s, 180, 'Query Side', 'read-optimized projection', ACCENT)
      box(180 * s, H / 2 - 55, 170 * s, 44, 'CommandHandler', '', ORANGE)
      box(180 * s, H / 2, 170 * s, 44, 'Domain Model', '', VIOLET)
      box(180 * s, H / 2 + 55, 170 * s, 44, 'EventBus', '', GREEN)
      box(520 * s, H / 2, 170 * s, 52, 'ReadModel', 'denormalized', ACCENT)
      arrow(255 * s, H / 2 + 55, 435 * s, H / 2 + 10, GREEN, '7 4')
      lbl(W / 2, H - 14, 'Writes optimize correctness; reads optimize latency and projection shape.', MUTED)
    }

    if (step === 4) {
      // Event Sourcing
      lbl(W / 2, 18, '4.6 — Event Sourcing: store events, replay state', ACCENT)
      box(175 * s, H / 2, 210 * s, 130, 'Traditional', 'balance = 100', ORANGE)
      box(510 * s, H / 2, 290 * s, 160, 'Event Store', 'Deposited +50  •  Withdrew -20  •  Deposited +70', ACCENT)
      arrow(280 * s, H / 2, 365 * s, H / 2, GREEN, '6 4')
      lbl(W / 2, H / 2 + 65, 'Replay → balance = 100', GREEN)
      lbl(W / 2, H - 14, 'Event sourcing keeps a full history, not only the latest row values.', MUTED)
    }

    const stepLabels = [
      'Hexagonal Architecture',
      'Ports (Interfaces)',
      'Adapters (Implementations)',
      'CQRS Split',
      'Event Sourcing',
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
