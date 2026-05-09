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

interface CDNStep {
  label: string
  requestAt: string
  cacheHit: boolean | null
  pathHighlight: string[]
  latency: string
  description: string
}

const STEPS: CDNStep[] = [
  { label: 'CDN Architecture', requestAt: '', cacheHit: null, pathHighlight: [], latency: '', description: 'Client → CDN Edge → Origin Server flow' },
  { label: 'Request: Cache MISS', requestAt: 'client', cacheHit: false, pathHighlight: ['client-cdn', 'cdn-origin'], latency: '~200ms', description: 'First request: CDN has no cached copy — fetches from origin (slow)' },
  { label: 'Origin Responds', requestAt: 'origin', cacheHit: false, pathHighlight: ['origin-cdn'], latency: '~180ms', description: 'Origin sends content + Cache-Control headers back to CDN edge' },
  { label: 'CDN Caches', requestAt: 'cdn', cacheHit: false, pathHighlight: ['cdn-client'], latency: '~200ms total', description: 'CDN stores content locally, delivers to client' },
  { label: 'Request: Cache HIT', requestAt: 'client', cacheHit: true, pathHighlight: ['client-cdn', 'cdn-client-hit'], latency: '~5ms', description: 'Subsequent request: CDN returns cached copy instantly (no origin hit)' },
  { label: 'CDN Hit Summary', requestAt: 'cdn', cacheHit: true, pathHighlight: ['cdn-client-hit'], latency: '~5ms', description: 'Cache hit ratio goal: 95%+. TTL controls freshness vs stale risk.' },
]

function drawCDN(
  svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
  W: number,
  step: CDNStep,
) {
  svg.selectAll('*').remove()
  const H = 200

  const nodes = {
    client: { x: W * 0.1, y: H * 0.5, label: 'Client', color: ACCENT },
    cdn: { x: W * 0.5, y: H * 0.5, label: 'CDN\nEdge', color: step.cacheHit === true ? SUCCESS : step.cacheHit === false ? WARN : MUTED },
    origin: { x: W * 0.88, y: H * 0.5, label: 'Origin\nServer', color: MUTED },
  }

  // Defs for arrows
  const defs = svg.append('defs')
  const makeMarker = (id: string, color: string) => {
    const m = defs.append('marker').attr('id', id).attr('markerWidth', 8).attr('markerHeight', 8)
      .attr('refX', 6).attr('refY', 3).attr('orient', 'auto')
    m.append('path').attr('d', 'M0,0 L0,6 L8,3 z').attr('fill', color)
  }
  makeMarker('arr-accent', ACCENT)
  makeMarker('arr-success', SUCCESS)
  makeMarker('arr-warn', WARN)
  makeMarker('arr-muted', BORDER)

  // Draw edge connections
  const edgeDefs = [
    { id: 'client-cdn', x1: nodes.client.x + 36, y1: nodes.client.y - 6, x2: nodes.cdn.x - 44, y2: nodes.cdn.y - 6, label: 'req', color: step.pathHighlight.includes('client-cdn') ? ACCENT : BORDER, marker: step.pathHighlight.includes('client-cdn') ? 'arr-accent' : 'arr-muted' },
    { id: 'cdn-client', x1: nodes.cdn.x - 44, y1: nodes.cdn.y + 6, x2: nodes.client.x + 36, y2: nodes.client.y + 6, label: step.cacheHit === false ? 'miss→' : '', color: step.pathHighlight.includes('cdn-client') ? WARN : BORDER, marker: step.pathHighlight.includes('cdn-client') ? 'arr-warn' : 'arr-muted' },
    { id: 'cdn-client-hit', x1: nodes.cdn.x - 44, y1: nodes.cdn.y + 6, x2: nodes.client.x + 36, y2: nodes.client.y + 6, label: 'HIT ⚡', color: step.pathHighlight.includes('cdn-client-hit') ? SUCCESS : BORDER, marker: step.pathHighlight.includes('cdn-client-hit') ? 'arr-success' : 'arr-muted' },
    { id: 'cdn-origin', x1: nodes.cdn.x + 44, y1: nodes.cdn.y - 6, x2: nodes.origin.x - 38, y2: nodes.origin.y - 6, label: 'fetch', color: step.pathHighlight.includes('cdn-origin') ? WARN : BORDER, marker: step.pathHighlight.includes('cdn-origin') ? 'arr-warn' : 'arr-muted' },
    { id: 'origin-cdn', x1: nodes.origin.x - 38, y1: nodes.origin.y + 6, x2: nodes.cdn.x + 44, y2: nodes.cdn.y + 6, label: 'data', color: step.pathHighlight.includes('origin-cdn') ? MUTED : BORDER, marker: step.pathHighlight.includes('origin-cdn') ? 'arr-muted' : 'arr-muted' },
  ]

  edgeDefs.forEach((e) => {
    if (e.id === 'cdn-client' && step.pathHighlight.includes('cdn-client-hit')) return
    if (e.id === 'cdn-client-hit' && !step.pathHighlight.includes('cdn-client-hit')) return
    svg.append('line')
      .attr('x1', e.x1).attr('y1', e.y1).attr('x2', e.x2).attr('y2', e.y2)
      .attr('stroke', e.color).attr('stroke-width', step.pathHighlight.includes(e.id) ? 2.5 : 1)
      .attr('marker-end', `url(#${e.marker})`)
    if (e.label && step.pathHighlight.includes(e.id)) {
      svg.append('text').attr('x', (e.x1 + e.x2) / 2).attr('y', e.y1 - 4)
        .attr('text-anchor', 'middle').attr('fill', e.color).attr('font-size', 9).text(e.label)
    }
  })

  // Draw nodes
  Object.entries(nodes).forEach(([, n]) => {
    const lines = n.label.split('\n')
    svg.append('rect').attr('x', n.x - 36).attr('y', n.y - 22).attr('width', 72).attr('height', 44)
      .attr('rx', 8).attr('fill', CARD).attr('stroke', n.color).attr('stroke-width', 2)
    lines.forEach((line, i) => {
      svg.append('text').attr('x', n.x).attr('y', n.y + (i - (lines.length - 1) / 2) * 14 + 4)
        .attr('text-anchor', 'middle').attr('fill', n.color).attr('font-size', 11).attr('font-weight', '600').text(line)
    })
  })

  // CDN cache hit/miss indicator
  if (step.cacheHit !== null) {
    const label = step.cacheHit ? 'CACHE HIT' : 'CACHE MISS'
    const color = step.cacheHit ? SUCCESS : RED
    svg.append('rect').attr('x', nodes.cdn.x - 36).attr('y', nodes.cdn.y - 48).attr('width', 72).attr('height', 18)
      .attr('rx', 3).attr('fill', step.cacheHit ? 'rgba(63,185,80,0.2)' : 'rgba(248,113,113,0.2)').attr('stroke', color)
    svg.append('text').attr('x', nodes.cdn.x).attr('y', nodes.cdn.y - 35)
      .attr('text-anchor', 'middle').attr('fill', color).attr('font-size', 9).attr('font-weight', '700').text(label)
  }

  // Latency badge
  if (step.latency) {
    svg.append('text').attr('x', W / 2).attr('y', H - 8).attr('text-anchor', 'middle')
      .attr('fill', step.cacheHit ? SUCCESS : WARN).attr('font-size', 11).attr('font-weight', '700').text(`Latency: ${step.latency}`)
  }
}

export function VideoObjectStorageVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(STEPS.length - 1)

  useEffect(() => {
    if (!svgRef.current) return
    const W = svgRef.current.parentElement?.offsetWidth ?? 600
    const svg = d3.select(svgRef.current).attr('height', 200)
    drawCDN(svg, W, STEPS[step])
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
