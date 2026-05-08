import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../useAnimationLoop'
import { VisualizerControls } from '../VisualizerControls'
import type { VisualizerProps } from '../visualizerRegistry'

type LLMode = 'reverse' | 'detect'

interface LLStep {
  nodes: number[]
  highlighted: number[]   // indices of highlighted nodes
  arrows: Array<[number, number]> // edges by node-index pairs
  pointers: Array<{ label: string; nodeIdx: number; color: string }>
  msg: string
}

const ORIGINAL_LIST = [1, 2, 3, 4, 5]

function buildReverseSteps(): LLStep[] {
  const steps: LLStep[] = []
  const nodes = ORIGINAL_LIST.slice()
  const n = nodes.length

  // Initial state
  const allArrows: Array<[number, number]> = nodes.slice(0, -1).map((_, i) => [i, i + 1] as [number, number])
  steps.push({
    nodes: nodes.slice(),
    highlighted: [],
    arrows: allArrows.slice(),
    pointers: [{ label: 'prev=null', nodeIdx: -1, color: '#8b949e' }, { label: 'cur', nodeIdx: 0, color: '#58a6ff' }],
    msg: 'Reverse linked list. prev=null, cur=head.',
  })

  // Simulate in-place reversal (just show pointer movement)
  const arrows = allArrows.slice()
  for (let i = 0; i < n; i++) {
    const cur = i
    const next = i + 1 < n ? i + 1 : -1
    const prevIdx = i - 1

    // Remove arrow from cur->next (we reverse it)
    const filteredArrows = arrows.filter(([a, b]) => !(a === cur && b === next))
    if (prevIdx >= 0) {
      // Add reversed arrow cur->prev (but for clarity just show reversed state)
    }

    steps.push({
      nodes: nodes.slice(),
      highlighted: [cur],
      arrows: filteredArrows.slice(),
      pointers: [
        { label: 'prev', nodeIdx: prevIdx, color: '#f59e0b' },
        { label: 'cur', nodeIdx: cur, color: '#58a6ff' },
        { label: 'next', nodeIdx: next, color: '#4ade80' },
      ].filter(p => p.nodeIdx >= 0),
      msg: `Step ${i + 1}: cur.next=prev (node[${cur}].next → ${prevIdx >= 0 ? `node[${prevIdx}]` : 'null'}). Move forward.`,
    })

    // update arrows to show reversed direction
    if (prevIdx >= 0) {
      arrows.push([cur, prevIdx] as [number, number])
    }
    // filter out cur->next from remaining
    const idx = arrows.findIndex(([a, b]) => a === cur && b === next)
    if (idx >= 0) arrows.splice(idx, 1)
  }

  // Final reversed
  const reversedArrows: Array<[number, number]> = []
  for (let i = n - 1; i > 0; i--) reversedArrows.push([i, i - 1])
  steps.push({
    nodes: nodes.slice(),
    highlighted: Array.from({ length: n }, (_, i) => i),
    arrows: reversedArrows,
    pointers: [{ label: 'head', nodeIdx: n - 1, color: '#4ade80' }],
    msg: 'Reversal complete! New head = node[4].',
  })

  return steps
}

function buildDetectSteps(): LLStep[] {
  // Simulate Floyd's on a list that has a cycle: 1->2->3->4->5->3
  const steps: LLStep[] = []
  const nodes = [1, 2, 3, 4, 5]
  const n = nodes.length

  // cycle: node[4].next = node[2]
  const cycleTarget = 2
  const baseArrows: Array<[number, number]> = [
    [0, 1], [1, 2], [2, 3], [3, 4], [4, cycleTarget],
  ]

  steps.push({
    nodes, highlighted: [], arrows: baseArrows,
    pointers: [{ label: 'slow', nodeIdx: 0, color: '#58a6ff' }, { label: 'fast', nodeIdx: 0, color: '#f59e0b' }],
    msg: 'Floyd\'s cycle detection. slow=head, fast=head.',
  })

  // Simulate: slow moves 1, fast moves 2
  let slow = 0, fast = 0
  const cycleNext = (idx: number) => idx === 4 ? cycleTarget : idx < 4 ? idx + 1 : idx

  for (let iter = 0; iter < 6; iter++) {
    slow = cycleNext(slow)
    fast = cycleNext(cycleNext(fast))
    const met = slow === fast
    steps.push({
      nodes, highlighted: met ? [slow] : [slow, fast],
      arrows: baseArrows,
      pointers: [
        { label: 'slow', nodeIdx: slow, color: '#58a6ff' },
        { label: 'fast', nodeIdx: fast, color: '#f59e0b' },
      ],
      msg: met
        ? `slow=fast=node[${slow}]! Cycle detected.`
        : `slow=node[${slow}], fast=node[${fast}]. No meet yet.`,
    })
    if (met) break
  }

  return steps
}

const REVERSE_STEPS = buildReverseSteps()
const DETECT_STEPS = buildDetectSteps()

export function LinkedListsVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [mode, setMode] = useState<LLMode>('reverse')
  const steps = mode === 'reverse' ? REVERSE_STEPS : DETECT_STEPS
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(steps.length - 1)

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()
    const W = svgRef.current.parentElement?.offsetWidth ?? 600
    const cur = steps[step]
    const n = cur.nodes.length

    const nodeR = 20
    const gap = Math.min(72, (W - 40) / n)
    const startX = (W - (n - 1) * gap) / 2
    const cy = 52

    // Compute node positions
    const pos = (i: number) => ({ x: startX + i * gap, y: cy })

    // Draw arrows
    svg.append('defs').append('marker')
      .attr('id', 'll-arrow').attr('markerWidth', 8).attr('markerHeight', 8)
      .attr('refX', 6).attr('refY', 3).attr('orient', 'auto')
      .append('path').attr('d', 'M0,0 L0,6 L8,3 z').attr('fill', '#30363d')

    cur.arrows.forEach(([ai, bi]) => {
      const a = pos(ai); const b = pos(bi)
      const forward = bi > ai
      const arcYOffset = forward ? 0 : -30

      if (forward || bi === ai - 1) {
        svg.append('line')
          .attr('x1', a.x + nodeR).attr('y1', a.y).attr('x2', b.x - nodeR).attr('y2', b.y)
          .attr('stroke', '#30363d').attr('stroke-width', 1.5).attr('marker-end', 'url(#ll-arrow)')
      } else {
        // Back-edge: draw arc above
        const mx = (a.x + b.x) / 2
        const my = cy + arcYOffset
        svg.append('path')
          .attr('d', `M${a.x + nodeR},${a.y} Q${mx},${my} ${b.x + nodeR},${b.y}`)
          .attr('fill', 'none').attr('stroke', '#f59e0b').attr('stroke-width', 1.5).attr('stroke-dasharray', '4,3')
          .attr('marker-end', 'url(#ll-arrow)')
      }
    })

    // Draw nodes
    cur.nodes.forEach((v, i) => {
      const { x, y } = pos(i)
      const isHi = cur.highlighted.includes(i)
      svg.append('circle').attr('cx', x).attr('cy', y).attr('r', nodeR)
        .attr('fill', isHi ? 'rgba(88,166,255,0.25)' : '#161b22')
        .attr('stroke', isHi ? '#58a6ff' : '#30363d').attr('stroke-width', isHi ? 2 : 1.5)
      svg.append('text').attr('x', x).attr('y', y + 5).attr('text-anchor', 'middle')
        .attr('fill', isHi ? '#58a6ff' : '#e6edf3').attr('font-size', 13).attr('font-family', 'JetBrains Mono').attr('font-weight', '700').text(v)
    })

    // Draw pointer labels
    cur.pointers.forEach(p => {
      const { x } = pos(p.nodeIdx)
      svg.append('text').attr('x', x).attr('y', cy + nodeR + 14).attr('text-anchor', 'middle')
        .attr('fill', p.color).attr('font-size', 10).attr('font-family', 'JetBrains Mono').attr('font-weight', '700').text(p.label)
    })

    // Description
    svg.append('text').attr('x', W / 2).attr('y', cy + nodeR + 30).attr('text-anchor', 'middle')
      .attr('fill', '#8b949e').attr('font-size', 11).attr('font-family', 'JetBrains Mono')
      .text(cur.msg.length > 62 ? cur.msg.substring(0, 62) + '…' : cur.msg)
  }, [step, mode])

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <div className="flex gap-2 mb-3">
        <button onClick={() => { setMode('reverse'); reset() }} className={`px-3 py-1 text-xs rounded border transition-colors ${mode === 'reverse' ? 'border-accent text-accent bg-accent/10' : 'border-border text-muted hover:border-accent'}`}>Reverse List</button>
        <button onClick={() => { setMode('detect'); reset() }} className={`px-3 py-1 text-xs rounded border transition-colors ${mode === 'detect' ? 'border-accent text-accent bg-accent/10' : 'border-border text-muted hover:border-accent'}`}>Cycle Detection</button>
      </div>
      <svg ref={svgRef} className="w-full" height={130} />
      <VisualizerControls step={step} maxSteps={steps.length - 1} isPlaying={isPlaying} onStepForward={stepForward} onStepBack={stepBack} onReset={reset} onTogglePlay={togglePlay} onSpeedChange={setSpeed} />
    </div>
  )
}
