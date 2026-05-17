import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../../useAnimationLoop'
import { VisualizerControls } from '../../VisualizerControls'
import type { VisualizerProps } from '../../visualizerRegistry'
import { COLORS } from './dddUtils'

// Steps:
// 0 – Domain expert holds tacit knowledge; developer has blank model
// 1 – Knowledge crunching session: concepts surface
// 2 – Early rough model with domain expert feedback arrows
// 3 – Breakthrough: model clicks, simpler and clearer
// 4 – Refined model aligned with domain language

const BG = COLORS.BG
const BG_CARD = COLORS.BG_CARD
const TEXT = COLORS.TEXT
const MUTED = COLORS.MUTED
const ACCENT = COLORS.GOLD
const BLUE = COLORS.BLUE
const GREEN = COLORS.GREEN
const VIOLET = COLORS.VIOLET
const RED = COLORS.RED

export function KnowledgeCrunchingVisualizer(_props: VisualizerProps) {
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

    function arrow(x1: number, y1: number, x2: number, y2: number, color: string, dash?: string) {
      svg.append('line')
        .attr('x1', x1).attr('y1', y1).attr('x2', x2).attr('y2', y2)
        .attr('stroke', color).attr('stroke-width', 1.5)
        .attr('stroke-dasharray', dash ?? 'none')
    }

    const s = W / 700

    if (step === 0) {
      lbl(W / 2, 18, '1.1 — Domain expert holds knowledge; developer has empty model', ACCENT)
      box(160 * s, H / 2, 200 * s, 130, 'Domain Expert', '"lapsed policy"', ACCENT)
      box(540 * s, H / 2, 200 * s, 130, 'Developer', '??? (no model)', MUTED)
      lbl(160 * s, H / 2 + 45, 'Tacit knowledge, years of experience', MUTED)
      lbl(540 * s, H / 2 + 45, 'Technical skill, no domain model', MUTED)
      lbl(W / 2, H / 2, '?', RED, 20)
      lbl(W / 2, H - 14, 'Knowledge crunching bridges this gap through intensive collaboration', MUTED)
    }

    if (step === 1) {
      lbl(W / 2, 18, '1.2 — Knowledge crunching session: concepts surface', ACCENT)
      box(160 * s, H / 2 - 20, 180 * s, 90, 'Domain Expert', 'explains scenarios', ACCENT)
      box(540 * s, H / 2 - 20, 180 * s, 90, 'Developer', 'sketches model', BLUE)
      arrow(250 * s, H / 2 - 20, 450 * s, H / 2 - 20, ACCENT)
      arrow(450 * s, H / 2 + 10, 250 * s, H / 2 + 10, BLUE, '6 4')
      const concepts = ['Lapsed Policy', 'Cancelled Policy', 'Reinstatement', 'Grace Period']
      concepts.forEach((c, i) => {
        box(100 * s + i * 160 * s, H - 45, 130 * s, 32, c, '', VIOLET)
      })
      lbl(W / 2, H - 10, 'Concepts emerge from scenarios, not from requirements documents', MUTED)
    }

    if (step === 2) {
      lbl(W / 2, 18, '1.3 — Early rough model with expert feedback loop', ACCENT)
      // Central model box
      svg.append('rect')
        .attr('x', W / 2 - 160 * s).attr('y', 45)
        .attr('width', 320 * s).attr('height', 130)
        .attr('rx', 10).attr('fill', 'rgba(88,166,255,0.06)')
        .attr('stroke', BLUE).attr('stroke-width', 1.5).attr('stroke-dasharray', '6 4')
      lbl(W / 2, 62, 'Draft Model', BLUE)
      box(W / 2 - 90 * s, 110, 120 * s, 40, 'Policy', 'status: active|lapsed', BLUE)
      box(W / 2 + 90 * s, 110, 120 * s, 40, 'LapsedPolicy', 'days > 30', VIOLET)
      box(100 * s, H / 2 + 30, 140 * s, 44, 'Domain Expert', '"not quite right"', ACCENT)
      box(600 * s, H / 2 + 30, 140 * s, 44, 'Developer', 'revises model', BLUE)
      arrow(172 * s, H / 2 + 30, W / 2 - 170 * s, 120, RED)
      arrow(W / 2 + 170 * s, 120, 528 * s, H / 2 + 30, GREEN)
      lbl(W / 2, H - 10, 'Feedback loops refine the model — incorrect assumptions are corrected early', MUTED)
    }

    if (step === 3) {
      lbl(W / 2, 18, '1.4 — Breakthrough: model suddenly clicks and simplifies', ACCENT)
      // Old complex model (faded)
      svg.append('g').style('opacity', 0.3).call(g => {
        g.append('rect')
          .attr('x', 30 * s).attr('y', 40).attr('width', 200 * s).attr('height', 150)
          .attr('rx', 8).attr('fill', BG_CARD).attr('stroke', RED).attr('stroke-width', 1)
        g.append('text').attr('x', 130 * s).attr('y', 65).attr('text-anchor', 'middle')
          .attr('fill', RED).attr('font-size', 10).text('Old Model (clunky)')
        ;['Policy+flags', 'status enum 5 values', 'conditionals everywhere', 'PolicyStateManager'].forEach((t, i) => {
          g.append('text').attr('x', 130 * s).attr('y', 90 + i * 20)
            .attr('text-anchor', 'middle').attr('fill', MUTED).attr('font-size', 9).text(t)
        })
      })
      arrow(240 * s, H / 2, 340 * s, H / 2, ACCENT)
      lbl(290 * s, H / 2 - 10, 'breakthrough', GREEN)
      // New clean model
      svg.append('rect')
        .attr('x', 350 * s).attr('y', 40).attr('width', 300 * s).attr('height', 150)
        .attr('rx', 8).attr('fill', 'rgba(74,222,128,0.06)')
        .attr('stroke', GREEN).attr('stroke-width', 1.5)
      lbl(500 * s, 60, 'New Model (clear)', GREEN)
      ;['ActivePolicy', 'LapsedPolicy', 'CancelledPolicy', 'Reinstatement'].forEach((t, i) => {
        box(440 * s + (i % 2) * 130 * s, 100 + Math.floor(i / 2) * 50, 100 * s, 34, t, '', VIOLET)
      })
      lbl(W / 2, H - 10, 'Breakthroughs require refactoring — but produce qualitatively better models', MUTED)
    }

    if (step === 4) {
      lbl(W / 2, 18, '1.5 — Refined model: code matches domain language exactly', ACCENT)
      const nodes = [
        { cx: W / 2, cy: 80, label: 'Policy', sub: '«abstract»', color: ACCENT },
        { cx: 180 * s, cy: 170, label: 'ActivePolicy', sub: 'can lapse/cancel', color: GREEN },
        { cx: W / 2, cy: 170, label: 'LapsedPolicy', sub: 'grace period window', color: VIOLET },
        { cx: 520 * s, cy: 170, label: 'CancelledPolicy', sub: 'terminal state', color: RED },
      ]
      nodes.forEach(n => box(n.cx, n.cy, 145 * s, 48, n.label, n.sub, n.color))
      arrow(W / 2, 104, 180 * s, 146, GREEN)
      arrow(W / 2, 104, W / 2, 146, VIOLET)
      arrow(W / 2, 104, 520 * s, 146, RED)
      lbl(W / 2, H - 24, '"lapsed policy" in conversation = LapsedPolicy in code', GREEN)
      lbl(W / 2, H - 10, 'Continuous refinement: model evolves as domain knowledge deepens', MUTED)
    }

    lbl(W / 2, H + 10,
      `Step ${step + 1}/5: ${ ['Gap between expert and developer', 'Knowledge crunching session', 'Early rough model + feedback', 'Breakthrough', 'Refined domain-aligned model'][step] }`,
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
