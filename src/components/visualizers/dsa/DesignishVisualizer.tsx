import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../useAnimationLoop'
import { VisualizerControls } from '../VisualizerControls'
import type { VisualizerProps } from '../visualizerRegistry'

// LRU Cache (capacity = 3): put(1,A), put(2,B), put(3,C), get(1), put(4,D), get(2)
interface LruNode {
  k: number
  v: string
}

interface LruStep {
  op: string
  result: string
  evicted: string
  dll: LruNode[]     // ordered MRU → LRU
  mapKeys: number[]  // keys present in hashmap
  desc: string
  highlighted: number // key being operated on (-1 = none)
}

const STEPS: LruStep[] = [
  {
    op: 'initial',
    result: '—',
    evicted: 'none',
    dll: [],
    mapKeys: [],
    desc: 'Empty LRU cache. Capacity = 3. DLL: HEAD ↔ TAIL. HashMap: {}',
    highlighted: -1,
  },
  {
    op: 'put(1, A)',
    result: 'ok',
    evicted: 'none',
    dll: [{ k: 1, v: 'A' }],
    mapKeys: [1],
    desc: 'put(1,A): new key → addToHead. map[1]=node. DLL: HEAD ↔ [1:A] ↔ TAIL',
    highlighted: 1,
  },
  {
    op: 'put(2, B)',
    result: 'ok',
    evicted: 'none',
    dll: [{ k: 2, v: 'B' }, { k: 1, v: 'A' }],
    mapKeys: [1, 2],
    desc: 'put(2,B): new key → addToHead. HEAD ↔ [2:B] ↔ [1:A] ↔ TAIL',
    highlighted: 2,
  },
  {
    op: 'put(3, C)',
    result: 'ok',
    evicted: 'none',
    dll: [{ k: 3, v: 'C' }, { k: 2, v: 'B' }, { k: 1, v: 'A' }],
    mapKeys: [1, 2, 3],
    desc: 'put(3,C): cache full (size=3). HEAD ↔ [3:C] ↔ [2:B] ↔ [1:A] ↔ TAIL',
    highlighted: 3,
  },
  {
    op: 'get(1)',
    result: 'A',
    evicted: 'none',
    dll: [{ k: 1, v: 'A' }, { k: 3, v: 'C' }, { k: 2, v: 'B' }],
    mapKeys: [1, 2, 3],
    desc: 'get(1): found → moveToHead. [1:A] is now MRU. HEAD ↔ [1:A] ↔ [3:C] ↔ [2:B] ↔ TAIL',
    highlighted: 1,
  },
  {
    op: 'put(4, D)',
    result: 'ok',
    evicted: '2:B',
    dll: [{ k: 4, v: 'D' }, { k: 1, v: 'A' }, { k: 3, v: 'C' }],
    mapKeys: [1, 3, 4],
    desc: 'put(4,D): full → evict tail [2:B] (LRU). Add [4:D] to head. HEAD ↔ [4:D] ↔ [1:A] ↔ [3:C] ↔ TAIL',
    highlighted: 4,
  },
  {
    op: 'get(2)',
    result: '-1',
    evicted: 'none',
    dll: [{ k: 4, v: 'D' }, { k: 1, v: 'A' }, { k: 3, v: 'C' }],
    mapKeys: [1, 3, 4],
    desc: 'get(2): key 2 was evicted → return -1 (miss)',
    highlighted: -1,
  },
]

const C = {
  bg: '#161b22',
  border: '#30363d',
  text: '#e6edf3',
  muted: '#8b949e',
  green: '#4ade80',
  blue: '#58a6ff',
  amber: '#f59e0b',
  red: '#f87171',
  sentinel: '#30363d',
}

const NODE_W = 52
const NODE_H = 32
const NODE_GAP = 10

export function DesignishVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const steps = STEPS
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(
    steps.length - 1,
  )

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const W = svgRef.current.parentElement?.offsetWidth ?? 560
    const H = 140
    svg.attr('height', H)

    const st = steps[step]

    // Build node list: sentinel HEAD + data nodes + sentinel TAIL
    const allNodes: Array<{ sentinel: boolean; label: string; k?: number; v?: string }> = [
      { sentinel: true, label: 'HEAD' },
      ...st.dll.map((n) => ({ sentinel: false, label: `${n.k}:${n.v}`, k: n.k, v: n.v })),
      { sentinel: true, label: 'TAIL' },
    ]

    // ── DLL section (top area y=20) ──
    const dllY = 20
    const totalDllW = allNodes.length * NODE_W + (allNodes.length - 1) * NODE_GAP
    const dllStartX = Math.max(8, (W * 0.58 - totalDllW) / 2 + 8)

    svg
      .append('text')
      .attr('x', dllStartX)
      .attr('y', dllY - 6)
      .attr('fill', C.muted)
      .attr('font-size', 9)
      .attr('font-family', 'JetBrains Mono, monospace')
      .text('Doubly-Linked List (MRU → LRU)')

    allNodes.forEach((node, i) => {
      const x = dllStartX + i * (NODE_W + NODE_GAP)
      const y = dllY
      const isSentinel = node.sentinel
      const isHighlighted = !isSentinel && node.k === st.highlighted

      // node rect
      svg
        .append('rect')
        .attr('x', x)
        .attr('y', y)
        .attr('width', NODE_W)
        .attr('height', NODE_H)
        .attr('rx', 6)
        .attr('fill', isSentinel ? '#0d1117' : isHighlighted ? 'rgba(245,158,11,0.2)' : 'rgba(245,158,11,0.08)')
        .attr('stroke', isSentinel ? C.sentinel : isHighlighted ? C.amber : '#facc15')
        .attr('stroke-width', isHighlighted ? 2.5 : 1.5)

      svg
        .append('text')
        .attr('x', x + NODE_W / 2)
        .attr('y', y + NODE_H / 2 + 5)
        .attr('text-anchor', 'middle')
        .attr('fill', isSentinel ? C.muted : isHighlighted ? C.amber : '#facc15')
        .attr('font-size', 10)
        .attr('font-family', 'JetBrains Mono, monospace')
        .attr('font-weight', isHighlighted ? '700' : '400')
        .text(node.label)

      // position labels under first/last data node
      if (!isSentinel) {
        const isFirst = i === 1
        const isLast = i === allNodes.length - 2
        if (isFirst) {
          svg
            .append('text')
            .attr('x', x + NODE_W / 2)
            .attr('y', y + NODE_H + 12)
            .attr('text-anchor', 'middle')
            .attr('fill', C.green)
            .attr('font-size', 8)
            .attr('font-family', 'JetBrains Mono, monospace')
            .text('MRU')
        }
        if (isLast && allNodes.length > 3) {
          svg
            .append('text')
            .attr('x', x + NODE_W / 2)
            .attr('y', y + NODE_H + 12)
            .attr('text-anchor', 'middle')
            .attr('fill', C.red)
            .attr('font-size', 8)
            .attr('font-family', 'JetBrains Mono, monospace')
            .text('LRU')
        }
      }

      // arrows between nodes (forward → and back ←)
      if (i < allNodes.length - 1) {
        const nx = x + NODE_W + NODE_GAP
        // forward →
        svg
          .append('line')
          .attr('x1', x + NODE_W)
          .attr('y1', y + NODE_H / 2 - 5)
          .attr('x2', nx)
          .attr('y2', y + NODE_H / 2 - 5)
          .attr('stroke', C.green)
          .attr('stroke-width', 1.2)
        svg
          .append('polygon')
          .attr(
            'points',
            `${nx},${y + NODE_H / 2 - 9} ${nx + 6},${y + NODE_H / 2 - 5} ${nx},${y + NODE_H / 2 - 1}`,
          )
          .attr('fill', C.green)
        // backward ←
        svg
          .append('line')
          .attr('x1', nx)
          .attr('y1', y + NODE_H / 2 + 5)
          .attr('x2', x + NODE_W)
          .attr('y2', y + NODE_H / 2 + 5)
          .attr('stroke', C.red)
          .attr('stroke-width', 1.2)
        svg
          .append('polygon')
          .attr(
            'points',
            `${x + NODE_W},${y + NODE_H / 2 + 1} ${x + NODE_W - 6},${y + NODE_H / 2 + 5} ${x + NODE_W},${y + NODE_H / 2 + 9}`,
          )
          .attr('fill', C.red)
      }
    })

    // ── HashMap section (right side) ──
    const mapX = Math.min(W * 0.64, W - 160)
    const mapY = 14
    svg
      .append('text')
      .attr('x', mapX)
      .attr('y', mapY)
      .attr('fill', C.muted)
      .attr('font-size', 9)
      .attr('font-family', 'JetBrains Mono, monospace')
      .text('HashMap')

    if (st.mapKeys.length === 0) {
      svg
        .append('text')
        .attr('x', mapX)
        .attr('y', mapY + 18)
        .attr('fill', C.border)
        .attr('font-size', 9)
        .attr('font-family', 'JetBrains Mono, monospace')
        .text('{ empty }')
    } else {
      st.mapKeys.forEach((k, idx) => {
        const my = mapY + 10 + idx * 24
        svg
          .append('rect')
          .attr('x', mapX)
          .attr('y', my)
          .attr('width', 120)
          .attr('height', 20)
          .attr('rx', 3)
          .attr('fill', 'rgba(245,158,11,0.07)')
          .attr('stroke', k === st.highlighted ? C.amber : C.border)
          .attr('stroke-width', k === st.highlighted ? 1.5 : 1)
        svg
          .append('text')
          .attr('x', mapX + 8)
          .attr('y', my + 14)
          .attr('fill', k === st.highlighted ? C.amber : '#ffa657')
          .attr('font-size', 9)
          .attr('font-family', 'JetBrains Mono, monospace')
          .text(`key ${k}  →  node ptr`)
      })
    }

    // ── Operation label + desc ──
    svg
      .append('text')
      .attr('x', W / 2)
      .attr('y', H - 24)
      .attr('text-anchor', 'middle')
      .attr('fill', '#facc15')
      .attr('font-size', 11)
      .attr('font-family', 'JetBrains Mono, monospace')
      .attr('font-weight', '600')
      .text(st.op + (st.evicted !== 'none' ? `  — evicted: ${st.evicted}` : '') + (st.result !== '—' && st.result !== 'ok' ? `  — returns: ${st.result}` : ''))

    svg
      .append('text')
      .attr('x', W / 2)
      .attr('y', H - 8)
      .attr('text-anchor', 'middle')
      .attr('fill', C.muted)
      .attr('font-size', 9)
      .attr('font-family', 'JetBrains Mono, monospace')
      .text(st.desc.length > 90 ? st.desc.substring(0, 90) + '…' : st.desc)
  }, [step])

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <div className="flex flex-wrap gap-3 mb-2 text-xs font-mono text-muted">
        <span>
          <span
            className="inline-block w-3 h-3 rounded mr-1 align-middle"
            style={{ background: 'rgba(74,222,128,0.2)', border: '1px solid #4ade80' }}
          />
          → next ptr
        </span>
        <span>
          <span
            className="inline-block w-3 h-3 rounded mr-1 align-middle"
            style={{ background: 'rgba(248,113,113,0.2)', border: '1px solid #f87171' }}
          />
          ← prev ptr
        </span>
        <span>
          <span
            className="inline-block w-3 h-3 rounded mr-1 align-middle"
            style={{ background: 'rgba(245,158,11,0.3)', border: '1.5px solid #f59e0b' }}
          />
          Active node
        </span>
        <span className="ml-1">LRU Cache (cap=3): DLL + HashMap — O(1) get &amp; put</span>
      </div>
      <svg ref={svgRef} className="w-full" height={140} />
      <VisualizerControls
        step={step}
        maxSteps={steps.length - 1}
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
