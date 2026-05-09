import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../../useAnimationLoop'
import { VisualizerControls } from '../../VisualizerControls'
import type { VisualizerProps } from '../../visualizerRegistry'

const CARD = '#161b22'
const BORDER = '#30363d'
const TEXT = '#e6edf3'
const MUTED = '#8b949e'
const ACCENT = '#58a6ff'
const SUCCESS = '#3fb950'
const WARN = '#f59e0b'
const RED = '#f87171'
const PURPLE = '#a78bfa'

interface TokenStep {
  label: string
  tokens: number
  capacity: number
  requests: { id: number; allowed: boolean }[]
  windowCount: number
  windowLimit: number
  description: string
}

const STEPS: TokenStep[] = [
  { label: 'Token Bucket: Full', tokens: 10, capacity: 10, requests: [], windowCount: 0, windowLimit: 10, description: 'Bucket starts full: 10 tokens available' },
  { label: 'Requests Arrive', tokens: 7, capacity: 10, requests: [{ id: 1, allowed: true }, { id: 2, allowed: true }, { id: 3, allowed: true }], windowCount: 3, windowLimit: 10, description: '3 requests consume 3 tokens — all allowed' },
  { label: 'Burst Traffic', tokens: 0, capacity: 10, requests: [{ id: 4, allowed: true }, { id: 5, allowed: true }, { id: 6, allowed: true }, { id: 7, allowed: true }, { id: 8, allowed: true }, { id: 9, allowed: true }, { id: 10, allowed: true }], windowCount: 10, windowLimit: 10, description: 'Burst: 7 more requests drain bucket to 0' },
  { label: 'Rate Limited!', tokens: 0, capacity: 10, requests: [{ id: 11, allowed: false }, { id: 12, allowed: false }], windowCount: 10, windowLimit: 10, description: 'Next requests are REJECTED — bucket empty (429 Too Many Requests)' },
  { label: 'Refill (next window)', tokens: 10, capacity: 10, requests: [], windowCount: 0, windowLimit: 10, description: 'New window: bucket refills to capacity. Cycle repeats.' },
]

function drawTokenBucket(
  svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
  W: number,
  step: TokenStep,
) {
  svg.selectAll('*').remove()
  const H = 200

  // Token bucket on the left
  const bx = 30
  const by = 30
  const bw = 80
  const bh = 120

  // Bucket outline
  svg.append('rect').attr('x', bx).attr('y', by).attr('width', bw).attr('height', bh)
    .attr('rx', 4).attr('fill', CARD).attr('stroke', PURPLE).attr('stroke-width', 2)

  // Fill level
  const fillH = (step.tokens / step.capacity) * bh
  const fillColor = step.tokens > step.capacity * 0.5 ? SUCCESS : step.tokens > 0 ? WARN : RED
  svg.append('rect').attr('x', bx + 2).attr('y', by + bh - fillH).attr('width', bw - 4).attr('height', fillH)
    .attr('rx', 2).attr('fill', fillColor).attr('fill-opacity', 0.5)

  // Token count
  svg.append('text').attr('x', bx + bw / 2).attr('y', by + bh / 2 + 6).attr('text-anchor', 'middle')
    .attr('fill', TEXT).attr('font-size', 22).attr('font-weight', '700').text(step.tokens)
  svg.append('text').attr('x', bx + bw / 2).attr('y', by + bh / 2 + 22).attr('text-anchor', 'middle')
    .attr('fill', MUTED).attr('font-size', 10).text(`/ ${step.capacity}`)

  // Label
  svg.append('text').attr('x', bx + bw / 2).attr('y', by - 8).attr('text-anchor', 'middle')
    .attr('fill', PURPLE).attr('font-size', 11).attr('font-weight', '600').text('Token Bucket')
  svg.append('text').attr('x', bx + bw / 2).attr('y', by + bh + 16).attr('text-anchor', 'middle')
    .attr('fill', MUTED).attr('font-size', 9).text('refills each window')

  // Requests on the right
  const rx2 = 160
  svg.append('text').attr('x', rx2).attr('y', by - 8).attr('fill', ACCENT).attr('font-size', 11).attr('font-weight', '600').text('Requests')

  const allReq = step.requests
  allReq.forEach((req, i) => {
    const qx = rx2 + (i % 5) * 36
    const qy = by + Math.floor(i / 5) * 36
    svg.append('rect').attr('x', qx).attr('y', qy).attr('width', 30).attr('height', 28).attr('rx', 4)
      .attr('fill', req.allowed ? 'rgba(63,185,80,0.15)' : 'rgba(248,113,113,0.15)')
      .attr('stroke', req.allowed ? SUCCESS : RED).attr('stroke-width', 1.2)
    svg.append('text').attr('x', qx + 15).attr('y', qy + 18).attr('text-anchor', 'middle')
      .attr('fill', req.allowed ? SUCCESS : RED).attr('font-size', 10).text(req.allowed ? '✓' : '✗')
  })

  // Sliding window counter bar
  const swx = 30
  const swy = H - 40
  const swW = W - 60
  svg.append('text').attr('x', swx).attr('y', swy - 8).attr('fill', MUTED).attr('font-size', 10).text(`Fixed Window: ${step.windowCount}/${step.windowLimit} requests`)
  svg.append('rect').attr('x', swx).attr('y', swy).attr('width', swW).attr('height', 16).attr('rx', 4)
    .attr('fill', CARD).attr('stroke', BORDER)
  const fillW = Math.min(swW * (step.windowCount / step.windowLimit), swW)
  if (fillW > 0) {
    const barColor = step.windowCount >= step.windowLimit ? RED : ACCENT
    svg.append('rect').attr('x', swx).attr('y', swy).attr('width', fillW).attr('height', 16).attr('rx', 4)
      .attr('fill', barColor).attr('fill-opacity', 0.7)
  }
}

export function RateLimiterVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(STEPS.length - 1)

  useEffect(() => {
    if (!svgRef.current) return
    const W = svgRef.current.parentElement?.offsetWidth ?? 600
    const svg = d3.select(svgRef.current).attr('height', 200)
    drawTokenBucket(svg, W, STEPS[step])
  }, [step])

  const cur = STEPS[step]

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <div className="mb-2 text-xs font-mono">
        <span style={{ color: PURPLE }}>{cur.label}</span>
        <span style={{ color: MUTED }} className="ml-3">{cur.description}</span>
      </div>
      <svg ref={svgRef} className="w-full" height={200} />
      <VisualizerControls step={step} maxSteps={STEPS.length - 1} isPlaying={isPlaying} onStepForward={stepForward} onStepBack={stepBack} onReset={reset} onTogglePlay={togglePlay} onSpeedChange={setSpeed} />
    </div>
  )
}
