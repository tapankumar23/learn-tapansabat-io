import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../../useAnimationLoop'
import { VisualizerControls } from '../../VisualizerControls'
import type { VisualizerProps } from '../../visualizerRegistry'
import { COLORS } from './sdiUtils'

const { CARD, BORDER, MUTED, ACCENT, WARN } = COLORS

interface GeoStep {
  label: string
  precision: number
  highlightCell: string
  description: string
}

const STEPS: GeoStep[] = [
  { label: 'World Grid (Geohash)', precision: 1, highlightCell: '', description: 'Geohash divides the world into a grid of cells using base-32 encoding' },
  { label: 'Zoom: Region', precision: 2, highlightCell: '9', description: 'Each character narrows the cell: "9" = eastern North America' },
  { label: 'Zoom: Metro Area', precision: 3, highlightCell: '9q', description: '"9q" = San Francisco Bay Area — precision 2' },
  { label: 'Zoom: City Block', precision: 4, highlightCell: '9q8', description: '"9q8" = ~downtown SF block — precision 3 (~40km × 20km)' },
  { label: 'Geohash Precision 4', precision: 5, highlightCell: '9q8y', description: '"9q8y" ≈ 5km × 5km cell — useful for nearby-search queries' },
  { label: 'Neighbor Cells', precision: 5, highlightCell: '9q8y-neighbors', description: 'Query neighbors to avoid edge-boundary misses in proximity search' },
]

function drawGeohash(
  svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
  W: number,
  step: GeoStep,
) {
  svg.selectAll('*').remove()
  const H = 200
  const mapW = Math.min(W * 0.6, 300)
  const mapH = H - 30
  const mapX = (W - mapW) / 2
  const mapY = 15

  // Grid
  const cols = Math.min(step.precision * 4, 32)
  const rows = Math.min(step.precision * 2, 16)
  const cellW = mapW / cols
  const cellH = mapH / rows

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = mapX + c * cellW
      const cy = mapY + r * cellH

      // Highlight region based on step
      let fill: string = CARD
      let stroke: string = BORDER
      let opacity = 1

      if (step.highlightCell === '9q8y-neighbors') {
        // Show center cell and neighbors
        const centerR = Math.floor(rows / 2)
        const centerC = Math.floor(cols / 2)
        const dr = Math.abs(r - centerR)
        const dc = Math.abs(c - centerC)
        if (dr === 0 && dc === 0) { fill = ACCENT; opacity = 0.6 }
        else if (dr <= 1 && dc <= 1) { fill = WARN; opacity = 0.4 }
      } else if (step.highlightCell && step.highlightCell.length > 0 && step.highlightCell !== '') {
        const centerR = Math.floor(rows / 2)
        const centerC = Math.floor(cols / 2)
        if (r === centerR && c === centerC) { fill = ACCENT; opacity = 0.7 }
      }

      svg.append('rect').attr('x', cx).attr('y', cy).attr('width', cellW - 0.5).attr('height', cellH - 0.5)
        .attr('fill', fill).attr('fill-opacity', opacity).attr('stroke', stroke).attr('stroke-width', 0.5)
    }
  }

  // Map border
  svg.append('rect').attr('x', mapX).attr('y', mapY).attr('width', mapW).attr('height', mapH)
    .attr('fill', 'none').attr('stroke', ACCENT).attr('stroke-width', 1.5).attr('rx', 2)

  // Labels
  svg.append('text').attr('x', mapX + mapW / 2).attr('y', mapY - 4).attr('text-anchor', 'middle')
    .attr('fill', MUTED).attr('font-size', 9).text(`Grid: ${cols} × ${rows} cells (precision ${step.precision - 1})`)

  // Legend
  const lx = W - 10
  const ly = mapY + 10
  if (step.highlightCell === '9q8y-neighbors') {
    svg.append('rect').attr('x', lx - 80).attr('y', ly).attr('width', 12).attr('height', 12).attr('fill', ACCENT).attr('fill-opacity', 0.6)
    svg.append('text').attr('x', lx - 64).attr('y', ly + 9).attr('fill', ACCENT).attr('font-size', 9).text('Query cell')
    svg.append('rect').attr('x', lx - 80).attr('y', ly + 18).attr('width', 12).attr('height', 12).attr('fill', WARN).attr('fill-opacity', 0.4)
    svg.append('text').attr('x', lx - 64).attr('y', ly + 27).attr('fill', WARN).attr('font-size', 9).text('Neighbors')
  }

  // Geohash label
  if (step.highlightCell && !step.highlightCell.includes('neighbor')) {
    svg.append('text').attr('x', W / 2).attr('y', H - 5).attr('text-anchor', 'middle')
      .attr('fill', ACCENT).attr('font-size', 11).attr('font-weight', '600').attr('font-family', 'monospace').text(`"${step.highlightCell}"`)
  }
}

export function GeoRealtimeVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(STEPS.length - 1)

  useEffect(() => {
    if (!svgRef.current) return
    const W = svgRef.current.parentElement?.offsetWidth ?? 600
    const svg = d3.select(svgRef.current).attr('height', 200)
    drawGeohash(svg, W, STEPS[step])
    return () => { d3.select(svgRef.current!).selectAll('*').remove() }
  }, [step])

  const cur = STEPS[step]

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <div className="mb-2 text-xs font-mono">
        <span style={{ color: ACCENT }}>{cur.label}</span>
        <span style={{ color: MUTED }} className="ml-3">{cur.description}</span>
      </div>
      <svg ref={svgRef} className="w-full" height={200} />
      <VisualizerControls step={step} maxSteps={STEPS.length - 1} isPlaying={isPlaying} onStepForward={stepForward} onStepBack={stepBack} onReset={reset} onTogglePlay={togglePlay} onSpeedChange={setSpeed} />
    </div>
  )
}
