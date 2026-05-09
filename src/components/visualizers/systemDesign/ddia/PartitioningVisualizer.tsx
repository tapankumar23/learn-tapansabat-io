import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../../useAnimationLoop'
import { VisualizerControls } from '../../VisualizerControls'
import type { VisualizerProps } from '../../visualizerRegistry'
import { COLORS } from './ddiaUtils'

// Steps animate hash vs range partitioning across 4 shards
// 0 - initial: 4 empty shards
// 1 - key routed via hash: uniform distribution
// 2 - more keys hashed: even spread across all shards
// 3 - hot key scenario: one shard overloaded (skew)
// 4 - rebalance: keys moved to balance load

const N_STEPS = 4

type PartitionMode = 'hash' | 'range'

interface Key { id: string; value: number; shard: number; isHot?: boolean }

function hashKey(v: number, nShards: number) { return v % nShards }

function rangeKey(v: number): number {
  if (v < 25) return 0
  if (v < 50) return 1
  if (v < 75) return 2
  return 3
}

const BASE_KEYS: Key[] = [
  { id: 'k1', value: 12, shard: 0 },
  { id: 'k2', value: 45, shard: 1 },
  { id: 'k3', value: 78, shard: 2 },
  { id: 'k4', value: 23, shard: 3 },
  { id: 'k5', value: 61, shard: 1 },
  { id: 'k6', value: 8, shard: 0 },
  { id: 'k7', value: 99, shard: 3 },
  { id: 'k8', value: 37, shard: 1 },
]

const HOT_KEYS: Key[] = [
  ...BASE_KEYS,
  { id: 'k9', value: 42, shard: 1, isHot: true },
  { id: 'k10', value: 46, shard: 1, isHot: true },
  { id: 'k11', value: 48, shard: 1, isHot: true },
]

function keysForStep(step: number, mode: PartitionMode): Key[] {
  const nShards = 4
  const assign = (keys: Key[]) => keys.map(k => ({
    ...k,
    shard: mode === 'hash' ? hashKey(k.value, nShards) : rangeKey(k.value),
  }))

  if (step === 0) return []
  if (step === 1) return assign(BASE_KEYS.slice(0, 4))
  if (step === 2) return assign(BASE_KEYS)
  if (step === 3) return assign(HOT_KEYS)
  // step 4: rebalance (evenly distribute)
  return assign(BASE_KEYS).map((k, i) => ({ ...k, shard: i % nShards }))
}

const DESCRIPTIONS: Record<number, string> = {
  0: 'Initial: 4 empty shards (partitions). Each shard handles a subset of data.',
  1: 'First 4 keys routed: hash(key) % 4 → uniform distribution begins.',
  2: 'More keys added: hash partitioning spreads load evenly across all shards.',
  3: 'Hot key: keys 42,46,48 all land on Shard 1 → skew → overload!',
  4: 'Rebalance: keys moved to equalize load. Consistent hashing minimizes moves.',
}

export function PartitioningVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [mode, setMode] = useState<PartitionMode>('hash')
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(N_STEPS)

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const W = svgRef.current.parentElement?.offsetWidth ?? 560
    const H = 230
    const keys = keysForStep(step, mode)

    const ACCENT = COLORS.VIOLET
    const GREEN = COLORS.GREEN
    const DANGER = COLORS.DANGER
    const MUTED = COLORS.MUTED
    const AMBER = COLORS.AMBER
    const BORDER = COLORS.BORDER

    const nShards = 4
    const shardW = (W - 40) / nShards - 10
    const shardH = 140
    const shardY = 50

    // Count keys per shard
    const shardCounts = Array(nShards).fill(0)
    keys.forEach(k => shardCounts[k.shard]++)

    // Draw shards
    for (let s = 0; s < nShards; s++) {
      const sx = 20 + s * (shardW + 10)
      const isHot = step === 3 && shardCounts[s] >= 5
      const isBalanced = step === 4
      const shardColor = isHot ? DANGER : (isBalanced ? GREEN : ACCENT)
      const shardFill = isHot ? 'rgba(248,113,113,0.08)' : (isBalanced ? 'rgba(63,185,80,0.08)' : 'rgba(167,139,250,0.08)')

      svg.append('rect').attr('x', sx).attr('y', shardY).attr('width', shardW).attr('height', shardH)
        .attr('rx', 6).attr('fill', shardFill).attr('stroke', shardColor).attr('stroke-width', 1.5)

      svg.append('text').attr('x', sx + shardW / 2).attr('y', shardY - 8)
        .attr('text-anchor', 'middle').attr('fill', shardColor)
        .attr('font-size', 10).attr('font-family', 'JetBrains Mono, monospace')
        .text(`Shard ${s}`)

      if (mode === 'range') {
        const ranges = ['0–24', '25–49', '50–74', '75–99']
        svg.append('text').attr('x', sx + shardW / 2).attr('y', shardY + shardH + 16)
          .attr('text-anchor', 'middle').attr('fill', MUTED).attr('font-size', 8)
          .text(ranges[s])
      } else {
        svg.append('text').attr('x', sx + shardW / 2).attr('y', shardY + shardH + 16)
          .attr('text-anchor', 'middle').attr('fill', MUTED).attr('font-size', 8)
          .text(`hash%4=${s}`)
      }

      // Load bar
      const maxLoad = 8, loadFrac = Math.min(shardCounts[s] / maxLoad, 1)
      svg.append('rect').attr('x', sx + 4).attr('y', shardY + shardH - 12).attr('width', shardW - 8).attr('height', 8)
        .attr('rx', 3).attr('fill', 'rgba(255,255,255,0.05)').attr('stroke', BORDER).attr('stroke-width', 0.5)
      if (loadFrac > 0) {
        svg.append('rect').attr('x', sx + 4).attr('y', shardY + shardH - 12).attr('width', (shardW - 8) * loadFrac).attr('height', 8)
          .attr('rx', 3).attr('fill', shardColor).attr('opacity', 0.7)
      }

      if (isHot) {
        svg.append('text').attr('x', sx + shardW / 2).attr('y', shardY + 16)
          .attr('text-anchor', 'middle').attr('fill', DANGER).attr('font-size', 9).attr('font-family', 'JetBrains Mono, monospace')
          .text('HOT!')
      }
    }

    // Draw key dots in their shards
    const shardKeyIdx = Array(nShards).fill(0)
    keys.forEach(k => {
      const s = k.shard
      const sx = 20 + s * (shardW + 10)
      const ki = shardKeyIdx[s]++
      const perRow = 3
      const col = ki % perRow, row = Math.floor(ki / perRow)
      const kx = sx + 10 + col * (shardW - 20) / perRow + (shardW - 20) / perRow / 2
      const ky = shardY + 25 + row * 24
      const kColor = k.isHot ? DANGER : (mode === 'range' ? AMBER : ACCENT)
      svg.append('circle').attr('cx', kx).attr('cy', ky).attr('r', 8)
        .attr('fill', `${kColor}22`).attr('stroke', kColor).attr('stroke-width', 1)
      svg.append('text').attr('x', kx).attr('y', ky + 4)
        .attr('text-anchor', 'middle').attr('fill', kColor)
        .attr('font-size', 7).attr('font-family', 'JetBrains Mono, monospace')
        .text(String(k.value))
    })

    // Status text
    svg.append('text').attr('x', W / 2).attr('y', H - 4)
      .attr('text-anchor', 'middle').attr('fill', MUTED).attr('font-size', 10)
      .text(DESCRIPTIONS[step])
    return () => { d3.select(svgRef.current!).selectAll('*').remove() }
  }, [step, mode])

  return (
    <div className="mt-4 bg-[#0d1117] border border-[#30363d] rounded-xl p-4">
      <div className="mb-2 text-xs text-[#8b949e] font-mono">Ch 5 — Partitioning: Hash and range partition distribution</div>
      <div className="flex gap-2 mb-3">
        {(['hash', 'range'] as PartitionMode[]).map(m => (
          <button key={m} onClick={() => { setMode(m); reset() }}
            className={`px-3 py-1 text-xs rounded border transition-colors ${mode === m ? 'border-[#a78bfa] text-[#a78bfa] bg-[#a78bfa]/10' : 'border-[#30363d] text-[#8b949e] hover:border-[#a78bfa]'}`}>
            {m === 'hash' ? 'Hash Partition' : 'Range Partition'}
          </button>
        ))}
      </div>
      <svg ref={svgRef} className="w-full" height={230} />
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
