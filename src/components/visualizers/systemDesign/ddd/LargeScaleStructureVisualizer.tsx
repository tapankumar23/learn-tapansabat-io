import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../../useAnimationLoop'
import { VisualizerControls } from '../../VisualizerControls'
import type { VisualizerProps } from '../../visualizerRegistry'
import { COLORS } from './dddUtils'

// Steps:
// 0 – Multiple bounded contexts with no visible structure
// 1 – System metaphor applied: "insurance pipeline"
// 2 – Responsibility layers for an insurance domain
// 3 – Knowledge level vs operational level pattern
// 4 – Pluggable component framework: core + swappable adapters

const BG = COLORS.BG
const BG_CARD = COLORS.BG_CARD
const TEXT = COLORS.TEXT
const MUTED = COLORS.MUTED
const ACCENT = COLORS.GOLD
const BLUE = COLORS.BLUE
const GREEN = COLORS.GREEN
const VIOLET = COLORS.VIOLET
const RED = COLORS.RED

export function LargeScaleStructureVisualizer(_props: VisualizerProps) {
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
      lbl(W / 2, 18, '16.0 — Many bounded contexts: hard to navigate without structure', RED)
      const contexts = [
        [100 * s, 100], [300 * s, 80], [500 * s, 100],
        [150 * s, 185], [350 * s, 195], [560 * s, 180],
      ]
      const names = ['Underwriting', 'Policy Admin', 'Claims', 'Billing', 'Reinsurance', 'Compliance']
      contexts.forEach(([cx, cy], i) => box(cx, cy, 150 * s, 50, names[i], '', MUTED))
      // Random arrows (confusion)
      ;[[100 * s, 100, 300 * s, 80], [300 * s, 80, 500 * s, 100], [150 * s, 185, 350 * s, 195],
        [100 * s, 125, 150 * s, 162], [500 * s, 125, 560 * s, 157]].forEach(([x1, y1, x2, y2]) =>
        arrow(x1, y1, x2, y2, MUTED, '4 4'))
      lbl(W / 2, H - 10, 'New engineers can\'t quickly understand what the system is or where things belong', RED)
    }

    if (step === 1) {
      lbl(W / 2, 18, '16.1 — System metaphor: "insurance pipeline"', ACCENT)
      // Pipeline visualization
      const stages = [
        { cx: 90 * s, label: 'Application', color: BLUE },
        { cx: 230 * s, label: 'Underwriting', color: VIOLET },
        { cx: 370 * s, label: 'Policy Issue', color: GREEN },
        { cx: 510 * s, label: 'Claims', color: ACCENT },
        { cx: 640 * s, label: 'Renewal', color: BLUE },
      ]
      stages.forEach((n, i) => {
        box(n.cx, H / 2 - 10, 120 * s, 50, n.label, '', n.color)
        if (i < stages.length - 1) {
          arrow(n.cx + 60 * s, H / 2 - 10, stages[i + 1].cx - 60 * s, H / 2 - 10, ACCENT)
        }
      })
      // Pipeline tube
      svg.append('rect').attr('x', 24 * s).attr('y', H / 2 - 36)
        .attr('width', 642 * s).attr('height', 52)
        .attr('rx', 26).attr('fill', 'none').attr('stroke', ACCENT)
        .attr('stroke-width', 2).attr('stroke-dasharray', '8 4').style('opacity', 0.3)
      lbl(W / 2, H - 24, '"The system is a pipeline: applications flow in, policies flow out,', ACCENT)
      lbl(W / 2, H - 10, 'claims are processed, and coverage renews." — shared metaphor for all stakeholders', MUTED)
    }

    if (step === 2) {
      lbl(W / 2, 18, '16.2 — Responsibility layers: horizontal domain strata', ACCENT)
      const layers = [
        { label: 'Decision Support', sub: 'analysis, recommendations', color: VIOLET, y: 55 },
        { label: 'Policy', sub: 'underwriting rules, pricing', color: ACCENT, y: 100 },
        { label: 'Operations', sub: 'claims, premiums, admin', color: BLUE, y: 145 },
        { label: 'Commitments', sub: 'policies, contracts', color: GREEN, y: 190 },
        { label: 'Operational', sub: 'physical facts, events', color: MUTED, y: 235 },
      ]
      layers.forEach(l => {
        svg.append('rect').attr('x', 30 * s).attr('y', l.y - 16)
          .attr('width', 640 * s).attr('height', 30)
          .attr('rx', 6).attr('fill', BG_CARD).attr('stroke', l.color).attr('stroke-width', 1.5)
        lbl(W / 2, l.y + 2, `${l.label}   ·   ${l.sub}`, l.color)
      })
      // Down arrow on left
      arrow(18 * s, 40, 18 * s, 248, MUTED)
      lbl(18 * s, 248 + 14, '↓', MUTED, 14)
      lbl(W / 2, H + 10, 'Higher layers depend on lower; lower layers never depend on higher', MUTED)
    }

    if (step === 3) {
      lbl(W / 2, 18, '16.3 — Knowledge level vs operational level', ACCENT)
      // Knowledge level (top)
      svg.append('rect').attr('x', 30 * s).attr('y', 38).attr('width', 640 * s).attr('height', 95)
        .attr('rx', 8).attr('fill', 'rgba(251,146,60,0.06)').attr('stroke', ACCENT).attr('stroke-width', 1.5)
      lbl(W / 2, 55, 'Knowledge Level — "the rules"', ACCENT)
      ;[
        { cx: 130 * s, label: 'Role', sub: 'SkillRequirements' },
        { cx: 300 * s, label: 'CertRule', sub: 'required certs' },
        { cx: 470 * s, label: 'BillingRate', sub: 'per role/region' },
        { cx: 610 * s, label: 'Eligibility', sub: 'rule constraints' },
      ].forEach(n => box(n.cx, 100, 120 * s, 44, n.label, n.sub, ACCENT))
      // Operational level (bottom)
      svg.append('rect').attr('x', 30 * s).attr('y', 155).attr('width', 640 * s).attr('height', 80)
        .attr('rx', 8).attr('fill', 'rgba(96,165,250,0.05)').attr('stroke', BLUE).attr('stroke-width', 1.5)
      lbl(W / 2, 172, 'Operational Level — "the instances"', BLUE)
      ;[
        { cx: 150 * s, label: 'Employee', sub: 'conforms to Role' },
        { cx: 350 * s, label: 'Placement', sub: 'follows rules' },
        { cx: 560 * s, label: 'Invoice', sub: 'uses BillingRate' },
      ].forEach(n => box(n.cx, 200, 160 * s, 36, n.label, n.sub, BLUE))
      arrow(W / 2, 123, W / 2, 152, MUTED)
      lbl(W / 2, H + 10, 'Change rules in knowledge level; operational level code stays unchanged', MUTED)
    }

    if (step === 4) {
      lbl(W / 2, 18, '16.4 — Pluggable component framework: swap implementations', ACCENT)
      // Core (center)
      svg.append('rect').attr('x', 230 * s).attr('y', 50).attr('width', 240 * s).attr('height', 80)
        .attr('rx', 8).attr('fill', 'rgba(251,146,60,0.08)').attr('stroke', ACCENT).attr('stroke-width', 2)
      lbl(350 * s, 68, 'Core Domain', ACCENT, 12)
      lbl(350 * s, 85, 'defines RiskAssessmentPort', MUTED, 9)
      lbl(350 * s, 100, '«interface»', ACCENT, 9)
      // Adapters (top)
      box(120 * s, 185, 150 * s, 44, 'RetailRiskImpl', 'implements port', GREEN)
      box(350 * s, 185, 150 * s, 44, 'CommercialRisk', 'implements port', BLUE)
      box(580 * s, 185, 150 * s, 44, 'MockRiskImpl', 'for tests', VIOLET)
      arrow(120 * s, 163, 280 * s, 130, GREEN)
      arrow(350 * s, 163, 350 * s, 130, BLUE)
      arrow(580 * s, 163, 420 * s, 130, VIOLET)
      lbl(W / 2, H - 24, 'Swapping an implementation = configuration change, not core code change', GREEN)
      lbl(W / 2, H - 10, 'Core stays stable; pluggable adapters handle variance across tenants/contexts', MUTED)
    }

    lbl(W / 2, H + 10,
      `Step ${step + 1}/5: ${ ['Many contexts, no structure', 'System Metaphor', 'Responsibility Layers', 'Knowledge Level', 'Pluggable Component Framework'][step] }`,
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
