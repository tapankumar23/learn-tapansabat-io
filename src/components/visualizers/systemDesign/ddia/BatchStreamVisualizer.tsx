import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../../useAnimationLoop'
import { VisualizerControls } from '../../VisualizerControls'
import type { VisualizerProps } from '../../visualizerRegistry'

// Steps animate Lambda vs Kappa architecture data flow
// 0 - data sources producing events
// 1 - batch layer processes (Lambda) / stream processor active (Kappa)
// 2 - serving layer ready / results flowing out
// 3 - compare: Lambda has batch + speed layers; Kappa has one stream

const N_STEPS = 3

type ArchMode = 'lambda' | 'kappa'

const DESCRIPTIONS: Record<ArchMode, Record<number, string>> = {
  lambda: {
    0: 'Lambda: raw events arrive and are written to both batch storage and speed layer.',
    1: 'Batch layer: MapReduce/Spark computes accurate views overnight. Speed layer handles recent data.',
    2: 'Serving layer merges batch views + real-time views for queries. Complex but accurate.',
    3: 'Trade-off: batch views are accurate but stale; speed layer is fast but approximate.',
  },
  kappa: {
    0: 'Kappa: all data flows through a single unified stream processing pipeline.',
    1: 'Stream processor (Flink/Kafka Streams) processes all data in real-time.',
    2: 'Single serving layer from stream output. Reprocess by replaying the log.',
    3: 'Simpler: one code path. Trade-off: may need long log retention for reprocessing.',
  },
}

interface Box { id: string; x: number; y: number; w: number; h: number; label: string; sublabel: string; color: string }

function lambdaBoxes(W: number, H: number, step: number): { boxes: Box[]; edges: { from: string; to: string; label?: string }[] } {
  const BLUE = '#58a6ff'
  const ORANGE = '#fb923c'
  const AMBER = '#fbbf24'
  const GREEN = '#3fb950'
  const VIOLET = '#a78bfa'

  const srcX = 20, srcY = H / 2 - 20
  const batchX = W * 0.35, batchY = 40
  const speedX = W * 0.35, speedY = H - 80
  const servingX = W * 0.65, servingY = H / 2 - 20
  const queryX = W - 70, queryY = H / 2 - 20

  const boxes: Box[] = [
    { id: 'src', x: srcX, y: srcY, w: 70, h: 40, label: 'Sources', sublabel: 'events', color: BLUE },
  ]

  if (step >= 1) {
    boxes.push(
      { id: 'batch', x: batchX, y: batchY, w: 100, h: 40, label: 'Batch Layer', sublabel: 'MapReduce', color: BLUE },
      { id: 'speed', x: speedX, y: speedY, w: 100, h: 40, label: 'Speed Layer', sublabel: 'stream proc', color: ORANGE },
    )
  }

  if (step >= 2) {
    boxes.push(
      { id: 'serving', x: servingX, y: servingY, w: 100, h: 40, label: 'Serving Layer', sublabel: 'merge views', color: GREEN },
    )
  }

  if (step >= 3) {
    boxes.push(
      { id: 'query', x: queryX, y: queryY, w: 60, h: 40, label: 'Query', sublabel: 'results', color: VIOLET },
    )
  }

  const edges: { from: string; to: string; label?: string }[] = []
  if (step >= 1) {
    edges.push(
      { from: 'src', to: 'batch', label: 'all data' },
      { from: 'src', to: 'speed', label: 'recent' },
    )
  }
  if (step >= 2) {
    edges.push(
      { from: 'batch', to: 'serving', label: 'batch views' },
      { from: 'speed', to: 'serving', label: 'realtime' },
    )
  }
  if (step >= 3) {
    edges.push({ from: 'serving', to: 'query' })
  }

  return { boxes, edges }
}

function kappaBoxes(W: number, H: number, step: number): { boxes: Box[]; edges: { from: string; to: string; label?: string }[] } {
  const BLUE = '#58a6ff'
  const ACCENT = '#818cf8'
  const GREEN = '#3fb950'
  const VIOLET = '#a78bfa'

  const srcX = 20, srcY = H / 2 - 20
  const kafkaX = W * 0.28, kafkaY = H / 2 - 20
  const streamX = W * 0.54, streamY = H / 2 - 20
  const servingX = W * 0.72, servingY = H / 2 - 20
  const queryX = W - 70, queryY = H / 2 - 20

  const boxes: Box[] = [
    { id: 'src', x: srcX, y: srcY, w: 70, h: 40, label: 'Sources', sublabel: 'events', color: BLUE },
  ]

  if (step >= 1) {
    boxes.push(
      { id: 'kafka', x: kafkaX, y: kafkaY, w: 80, h: 40, label: 'Kafka Log', sublabel: 'durable', color: ACCENT },
      { id: 'stream', x: streamX, y: streamY, w: 90, h: 40, label: 'Flink/Kafka', sublabel: 'Streams', color: ACCENT },
    )
  }
  if (step >= 2) {
    boxes.push(
      { id: 'serving', x: servingX, y: servingY, w: 80, h: 40, label: 'Serving', sublabel: 'stream out', color: GREEN },
    )
  }
  if (step >= 3) {
    boxes.push(
      { id: 'query', x: queryX, y: queryY, w: 60, h: 40, label: 'Query', sublabel: 'results', color: VIOLET },
    )
  }

  const edges: { from: string; to: string; label?: string }[] = []
  if (step >= 1) {
    edges.push(
      { from: 'src', to: 'kafka', label: 'stream' },
      { from: 'kafka', to: 'stream', label: 'consume' },
    )
  }
  if (step >= 2) {
    edges.push({ from: 'stream', to: 'serving', label: 'output' })
  }
  if (step >= 3) {
    edges.push({ from: 'serving', to: 'query' })
  }

  return { boxes, edges }
}

export function BatchStreamVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [mode, setMode] = useState<ArchMode>('lambda')
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(N_STEPS)

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const W = svgRef.current.parentElement?.offsetWidth ?? 560
    const H = 200
    const MUTED = '#8b949e'

    const { boxes, edges } = mode === 'lambda' ? lambdaBoxes(W, H, step) : kappaBoxes(W, H, step)

    const boxMap = new Map(boxes.map(b => [b.id, b]))

    // Draw edges
    edges.forEach(e => {
      const from = boxMap.get(e.from), to = boxMap.get(e.to)
      if (!from || !to) return
      const fx = from.x + from.w, fy = from.y + from.h / 2
      const tx = to.x, ty = to.y + to.h / 2
      const mx = (fx + tx) / 2, my = (fy + ty) / 2

      // Curved path if y differs
      if (Math.abs(fy - ty) > 10) {
        const path = `M${fx},${fy} C${fx + 40},${fy} ${tx - 40},${ty} ${tx},${ty}`
        svg.append('path').attr('d', path).attr('fill', 'none')
          .attr('stroke', from.color).attr('stroke-width', 1.5).attr('stroke-dasharray', '5,3').attr('opacity', 0.7)
          .attr('marker-end', `url(#arr-${from.id})`)
      } else {
        svg.append('line').attr('x1', fx).attr('y1', fy).attr('x2', tx - 4).attr('y2', ty)
          .attr('stroke', from.color).attr('stroke-width', 1.5).attr('opacity', 0.7)
          .attr('marker-end', `url(#arr-${from.id})`)
      }

      if (e.label) {
        svg.append('text').attr('x', mx).attr('y', (fy + ty) / 2 - 6)
          .attr('text-anchor', 'middle').attr('fill', MUTED).attr('font-size', 8)
          .text(e.label)
      }
    })

    // Draw boxes
    boxes.forEach(b => {
      svg.append('rect').attr('x', b.x).attr('y', b.y).attr('width', b.w).attr('height', b.h)
        .attr('rx', 6).attr('fill', `${b.color}18`).attr('stroke', b.color).attr('stroke-width', 1.5)
      svg.append('text').attr('x', b.x + b.w / 2).attr('y', b.y + 14)
        .attr('text-anchor', 'middle').attr('fill', b.color)
        .attr('font-size', 9).attr('font-family', 'JetBrains Mono, monospace')
        .text(b.label)
      svg.append('text').attr('x', b.x + b.w / 2).attr('y', b.y + 26)
        .attr('text-anchor', 'middle').attr('fill', MUTED)
        .attr('font-size', 8)
        .text(b.sublabel)
    })

    // Arrow markers per box color
    const defs = svg.append('defs')
    boxes.forEach(b => {
      const marker = defs.append('marker')
        .attr('id', `arr-${b.id}`).attr('markerWidth', 7).attr('markerHeight', 7)
        .attr('refX', 5).attr('refY', 3).attr('orient', 'auto')
      marker.append('polygon').attr('points', '0 0,5 3,0 6').attr('fill', b.color)
    })

    // Description
    svg.append('text').attr('x', W / 2).attr('y', H - 2)
      .attr('text-anchor', 'middle').attr('fill', MUTED).attr('font-size', 10)
      .text(DESCRIPTIONS[mode][step])
  }, [step, mode])

  return (
    <div className="mt-4 bg-[#0d1117] border border-[#30363d] rounded-xl p-4">
      <div className="mb-2 text-xs text-[#8b949e] font-mono">Ch 10-12 — Batch &amp; Stream: Lambda vs Kappa architecture data flow</div>
      <div className="flex gap-2 mb-3">
        {(['lambda', 'kappa'] as ArchMode[]).map(m => (
          <button key={m} onClick={() => { setMode(m); reset() }}
            className={`px-3 py-1 text-xs rounded border transition-colors ${mode === m ? 'border-[#818cf8] text-[#818cf8] bg-[#818cf8]/10' : 'border-[#30363d] text-[#8b949e] hover:border-[#818cf8]'}`}>
            {m === 'lambda' ? 'Lambda Architecture' : 'Kappa Architecture'}
          </button>
        ))}
      </div>
      <svg ref={svgRef} className="w-full" height={200} />
      <div className="mt-2 flex gap-4 text-xs text-[#8b949e]">
        <span><span className="text-[#58a6ff]">Lambda:</span> batch + speed layers, complex</span>
        <span><span className="text-[#818cf8]">Kappa:</span> single stream, replay log</span>
      </div>
      <VisualizerControls
        step={step}
        maxSteps={N_STEPS}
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
