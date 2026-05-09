import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../../useAnimationLoop'
import { VisualizerControls } from '../../VisualizerControls'
import type { VisualizerProps } from '../../visualizerRegistry'

// Steps animate LSM-Tree vs B-Tree write path
// LSM mode:
//   0 - write arrives at memtable (in-memory buffer)
//   1 - memtable flushed to SSTable (L0)
//   2 - compaction: L0 SSTables merged into L1
//   3 - read: bloom filter check → SSTable binary search
// B-Tree mode:
//   0 - root node shown
//   1 - traversal down to leaf
//   2 - write-ahead log (WAL) entry first
//   3 - leaf page updated in-place

const N_STEPS = 3

type EngineType = 'lsm' | 'btree'

const LSM_DESCRIPTIONS: Record<number, string> = {
  0: 'Write arrives: appended to in-memory MemTable (fast sequential write).',
  1: 'MemTable full → flushed to disk as immutable SSTable (Level 0).',
  2: 'Compaction: L0 SSTables merged and sorted into L1 (reclaims space, improves read).',
  3: 'Read: check Bloom filter → binary search in SSTable levels.',
}

const BTREE_DESCRIPTIONS: Record<number, string> = {
  0: 'B-Tree root node: contains separator keys directing traversal.',
  1: 'Write: traverse from root → internal node → leaf page (O(log n) depth).',
  2: 'Write-Ahead Log (WAL): write logged first for crash recovery.',
  3: 'Leaf page updated in-place. B-tree: good read perf, random I/O on write.',
}

function drawLSM(svg: d3.Selection<SVGSVGElement, unknown, null, undefined>, W: number, H: number, step: number) {
  const ORANGE = '#fb923c'
  const BLUE = '#58a6ff'
  const AMBER = '#fbbf24'
  const GREEN = '#3fb950'
  const MUTED = '#8b949e'
  const BORDER = '#30363d'

  // MemTable
  const memX = 20, memY = 20, memW = 130, memH = 40
  const memFilled = step >= 0
  svg.append('rect').attr('x', memX).attr('y', memY).attr('width', memW).attr('height', memH)
    .attr('rx', 6).attr('fill', memFilled ? 'rgba(251,146,60,0.2)' : 'rgba(255,255,255,0.03)')
    .attr('stroke', ORANGE).attr('stroke-width', 1.5)
  svg.append('text').attr('x', memX + memW / 2).attr('y', memY + 15)
    .attr('text-anchor', 'middle').attr('fill', ORANGE).attr('font-size', 10).attr('font-family', 'JetBrains Mono, monospace')
    .text('MemTable')
  svg.append('text').attr('x', memX + memW / 2).attr('y', memY + 29)
    .attr('text-anchor', 'middle').attr('fill', MUTED).attr('font-size', 8)
    .text('(in-memory)')

  if (step >= 0) {
    // incoming write arrow
    svg.append('line').attr('x1', memX - 30).attr('y1', memY + memH / 2)
      .attr('x2', memX).attr('y2', memY + memH / 2)
      .attr('stroke', ORANGE).attr('stroke-width', 2).attr('marker-end', 'url(#arr)')
    svg.append('text').attr('x', memX - 15).attr('y', memY + memH / 2 - 6)
      .attr('text-anchor', 'middle').attr('fill', ORANGE).attr('font-size', 9).attr('font-family', 'JetBrains Mono, monospace')
      .text('write')
  }

  // L0 SSTables
  const l0Y = 90
  const ssCount = step >= 1 ? 3 : 1
  for (let i = 0; i < ssCount; i++) {
    const sx = 20 + i * 50
    svg.append('rect').attr('x', sx).attr('y', l0Y).attr('width', 44).attr('height', 32)
      .attr('rx', 4)
      .attr('fill', step >= 1 ? 'rgba(88,166,255,0.12)' : 'rgba(255,255,255,0.03)')
      .attr('stroke', step >= 1 ? BLUE : BORDER).attr('stroke-width', 1.2)
    svg.append('text').attr('x', sx + 22).attr('y', l0Y + 13)
      .attr('text-anchor', 'middle').attr('fill', BLUE).attr('font-size', 8).attr('font-family', 'JetBrains Mono, monospace')
      .text(`SS${i + 1}`)
    svg.append('text').attr('x', sx + 22).attr('y', l0Y + 25)
      .attr('text-anchor', 'middle').attr('fill', MUTED).attr('font-size', 7)
      .text('L0')
  }

  if (step >= 1) {
    svg.append('text').attr('x', 80).attr('y', l0Y - 6)
      .attr('text-anchor', 'middle').attr('fill', BLUE).attr('font-size', 9).attr('font-family', 'JetBrains Mono, monospace')
      .text('SSTable Level 0 (flushed)')
    // flush arrow
    svg.append('line').attr('x1', memX + memW / 2).attr('y1', memY + memH)
      .attr('x2', memX + memW / 2).attr('y2', l0Y)
      .attr('stroke', BLUE).attr('stroke-width', 1.5).attr('stroke-dasharray', '4,3').attr('marker-end', 'url(#arr)')
  }

  // L1 compacted
  const l1Y = 150
  if (step >= 2) {
    svg.append('rect').attr('x', 20).attr('y', l1Y).attr('width', 180).attr('height', 34)
      .attr('rx', 6).attr('fill', 'rgba(63,185,80,0.1)').attr('stroke', GREEN).attr('stroke-width', 1.5)
    svg.append('text').attr('x', 110).attr('y', l1Y + 14)
      .attr('text-anchor', 'middle').attr('fill', GREEN).attr('font-size', 9).attr('font-family', 'JetBrains Mono, monospace')
      .text('Compacted SSTable — Level 1')
    svg.append('text').attr('x', 110).attr('y', l1Y + 26)
      .attr('text-anchor', 'middle').attr('fill', MUTED).attr('font-size', 8)
      .text('sorted, merged, deduped')
    // compaction arrow
    svg.append('line').attr('x1', 80).attr('y1', l0Y + 32).attr('x2', 80).attr('y2', l1Y)
      .attr('stroke', GREEN).attr('stroke-width', 1.5).attr('stroke-dasharray', '4,3').attr('marker-end', 'url(#arr)')
    svg.append('text').attr('x', 86).attr('y', (l0Y + 32 + l1Y) / 2)
      .attr('fill', MUTED).attr('font-size', 8).text('compact')
  }

  // Bloom filter on read
  if (step >= 3) {
    const bfX = W - 160, bfY = 20
    svg.append('rect').attr('x', bfX).attr('y', bfY).attr('width', 140).attr('height', 36)
      .attr('rx', 6).attr('fill', 'rgba(251,191,36,0.1)').attr('stroke', AMBER).attr('stroke-width', 1.5)
    svg.append('text').attr('x', bfX + 70).attr('y', bfY + 14)
      .attr('text-anchor', 'middle').attr('fill', AMBER).attr('font-size', 9).attr('font-family', 'JetBrains Mono, monospace')
      .text('Bloom Filter')
    svg.append('text').attr('x', bfX + 70).attr('y', bfY + 28)
      .attr('text-anchor', 'middle').attr('fill', MUTED).attr('font-size', 8)
      .text('skip levels with no key')
  }
}

function drawBTree(svg: d3.Selection<SVGSVGElement, unknown, null, undefined>, W: number, H: number, step: number) {
  const VIOLET = '#a78bfa'
  const ORANGE = '#fb923c'
  const MUTED = '#8b949e'
  const BORDER = '#30363d'
  const GREEN = '#3fb950'

  interface BNode { x: number; y: number; label: string; isLeaf?: boolean }

  const nodes: BNode[] = [
    { x: W / 2, y: 30, label: '[30|60]' },
    { x: W / 2 - 120, y: 90, label: '[10|20]' },
    { x: W / 2, y: 90, label: '[40|50]' },
    { x: W / 2 + 120, y: 90, label: '[70|80]' },
    { x: W / 2 - 160, y: 150, label: '10,15', isLeaf: true },
    { x: W / 2 - 80, y: 150, label: '20,25', isLeaf: true },
    { x: W / 2, y: 150, label: '40,45', isLeaf: true },
    { x: W / 2 + 80, y: 150, label: '50,55', isLeaf: true },
    { x: W / 2 + 160, y: 150, label: '70,75', isLeaf: true },
  ]

  const edges = [
    [0, 1], [0, 2], [0, 3],
    [1, 4], [1, 5], [2, 6], [2, 7], [3, 8],
  ]

  const traversalPath = step >= 1 ? [0, 2, 6] : []

  edges.forEach(([a, b]) => {
    const na = nodes[a], nb = nodes[b]
    const isTraversal = traversalPath.includes(a) && traversalPath.includes(b)
    svg.append('line').attr('x1', na.x).attr('y1', na.y + 14).attr('x2', nb.x).attr('y2', nb.y - 14)
      .attr('stroke', isTraversal ? VIOLET : BORDER).attr('stroke-width', isTraversal ? 2 : 1)
  })

  nodes.forEach((n, i) => {
    const isOnPath = traversalPath.includes(i)
    const isTarget = step >= 1 && i === 6
    const color = isTarget ? ORANGE : (isOnPath ? VIOLET : '#8b949e')
    const fill = isTarget ? 'rgba(251,146,60,0.15)' : (isOnPath ? 'rgba(167,139,250,0.1)' : 'rgba(255,255,255,0.03)')

    svg.append('rect')
      .attr('x', n.x - 36).attr('y', n.y - 14).attr('width', 72).attr('height', 28).attr('rx', 4)
      .attr('fill', fill).attr('stroke', color).attr('stroke-width', 1.5)
    svg.append('text').attr('x', n.x).attr('y', n.y + 4)
      .attr('text-anchor', 'middle').attr('fill', color)
      .attr('font-size', n.isLeaf ? 8 : 10).attr('font-family', 'JetBrains Mono, monospace')
      .text(n.label)
  })

  // WAL
  if (step >= 2) {
    const walX = 20, walY = 20
    svg.append('rect').attr('x', walX).attr('y', walY).attr('width', 100).attr('height', 50)
      .attr('rx', 6).attr('fill', 'rgba(63,185,80,0.1)').attr('stroke', GREEN).attr('stroke-width', 1.5)
    svg.append('text').attr('x', walX + 50).attr('y', walY + 16)
      .attr('text-anchor', 'middle').attr('fill', GREEN).attr('font-size', 9).attr('font-family', 'JetBrains Mono, monospace')
      .text('WAL')
    svg.append('text').attr('x', walX + 50).attr('y', walY + 29)
      .attr('text-anchor', 'middle').attr('fill', MUTED).attr('font-size', 8)
      .text('Write-Ahead Log')
    svg.append('text').attr('x', walX + 50).attr('y', walY + 42)
      .attr('text-anchor', 'middle').attr('fill', MUTED).attr('font-size', 7)
      .text('(crash recovery)')
  }

  // In-place update annotation
  if (step >= 3) {
    svg.append('text').attr('x', W / 2).attr('y', H - 4)
      .attr('text-anchor', 'middle').attr('fill', MUTED).attr('font-size', 10)
      .text('Leaf updated in-place — good reads, random write I/O')
  }
}

export function StorageRetrievalVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [engine, setEngine] = useState<EngineType>('lsm')
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(N_STEPS)

  const desc = engine === 'lsm' ? LSM_DESCRIPTIONS[step] : BTREE_DESCRIPTIONS[step]

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const W = svgRef.current.parentElement?.offsetWidth ?? 560
    const H = 210

    const defs = svg.append('defs')
    const marker = defs.append('marker')
      .attr('id', 'arr').attr('markerWidth', 7).attr('markerHeight', 7)
      .attr('refX', 5).attr('refY', 3).attr('orient', 'auto')
    marker.append('polygon').attr('points', '0 0,5 3,0 6').attr('fill', '#58a6ff')

    if (engine === 'lsm') drawLSM(svg, W, H, step)
    else drawBTree(svg, W, H, step)
  }, [step, engine])

  return (
    <div className="mt-4 bg-[#0d1117] border border-[#30363d] rounded-xl p-4">
      <div className="mb-2 text-xs text-[#8b949e] font-mono">Ch 3 — Storage &amp; Retrieval: LSM-Tree vs B-Tree write path</div>
      <div className="flex gap-2 mb-3">
        {(['lsm', 'btree'] as EngineType[]).map(e => (
          <button key={e} onClick={() => { setEngine(e); reset() }}
            className={`px-3 py-1 text-xs rounded border transition-colors ${engine === e ? 'border-[#fb923c] text-[#fb923c] bg-[#fb923c]/10' : 'border-[#30363d] text-[#8b949e] hover:border-[#fb923c]'}`}>
            {e === 'lsm' ? 'LSM-Tree' : 'B-Tree'}
          </button>
        ))}
      </div>
      <div className="mb-2 text-xs text-[#8b949e]">{desc}</div>
      <svg ref={svgRef} className="w-full" height={210} />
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
