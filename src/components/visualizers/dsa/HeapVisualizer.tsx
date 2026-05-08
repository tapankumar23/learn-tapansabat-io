import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../useAnimationLoop'
import { VisualizerControls } from '../VisualizerControls'
import type { VisualizerProps } from '../visualizerRegistry'

interface HeapStep {
  heap: number[]
  highlightSet: Set<number>
  op: string
  msg: string
}

const STEPPER_INPUT = [5, 3, 8, 1, 9, 2, 7]

function parentIdx(i: number) { return Math.floor((i - 1) / 2) }
function leftIdx(i: number)   { return 2 * i + 1 }
function rightIdx(i: number)  { return 2 * i + 2 }

function buildSteps(): HeapStep[] {
  const steps: HeapStep[] = []
  const heap: number[] = []
  let swaps = 0

  function snap(h: number[], hi: Set<number>, op: string, msg: string) {
    steps.push({ heap: h.slice(), highlightSet: new Set(hi), op, msg })
  }

  // INSERT PHASE
  for (const val of STEPPER_INPUT) {
    heap.push(val)
    const ni = heap.length - 1
    snap(heap, new Set([ni]), `Insert ${val}`, `Add ${val} at index ${ni}`)

    let i = ni
    while (i > 0) {
      const p = parentIdx(i)
      snap(heap, new Set([i, p]), `Sift-up ${val}`, `Compare [${i}]=${heap[i]} vs parent [${p}]=${heap[p]}`)
      if (heap[i] < heap[p]) {
        const t = heap[i]; heap[i] = heap[p]; heap[p] = t
        swaps++
        snap(heap, new Set([i, p]), `Sift-up ${val}`, `Swap! ${heap[p]} < ${heap[i]}. Swaps: ${swaps}`)
        i = p
      } else {
        snap(heap, new Set([i]), `Sift-up ${val}`, `${heap[i]} >= parent ${heap[p]}. Done.`)
        break
      }
    }
  }

  // POLL PHASE (3 times)
  for (let poll = 0; poll < 3 && heap.length > 0; poll++) {
    const root = heap[0]
    const last = heap[heap.length - 1]
    snap(heap, new Set([0, heap.length - 1]), `Poll min`, `Swap root ${root} with last ${last}`)
    heap[0] = last
    heap[heap.length - 1] = root
    heap.pop()
    swaps++

    snap(heap, new Set([0]), `Polled ${root}`, `Removed ${root}. New root=${heap[0] ?? '—'}. Sift-down.`)

    let i2 = 0
    while (true) {
      const l = leftIdx(i2)
      const r = rightIdx(i2)
      let best = i2
      if (l < heap.length && heap[l] < heap[best]) best = l
      if (r < heap.length && heap[r] < heap[best]) best = r

      const cmpSet = new Set([i2])
      if (l < heap.length) cmpSet.add(l)
      if (r < heap.length) cmpSet.add(r)

      snap(heap, cmpSet, `Sift-down`,
        best === i2 ? `[${i2}]=${heap[i2]} is smallest. Done.` : `Swap with smaller child [${best}]=${heap[best]}.`)

      if (best === i2) break

      const t2 = heap[i2]; heap[i2] = heap[best]; heap[best] = t2
      swaps++
      snap(heap, new Set([i2, best]), `Sift-down`, `Swapped. Continue from [${best}]. Swaps: ${swaps}`)
      i2 = best
    }
  }

  return steps
}

const STEPS = buildSteps()

export function HeapVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const steps = STEPS
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(steps.length - 1)

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()
    const W = svgRef.current.parentElement?.offsetWidth ?? 600
    const cur = steps[step]
    const heap = cur.heap
    const hi = cur.highlightSet
    const n = heap.length

    if (n === 0) {
      svg.append('text').attr('x', W / 2).attr('y', 60).attr('text-anchor', 'middle')
        .attr('fill', '#8b949e').attr('font-size', 13).attr('font-family', 'JetBrains Mono').text('(heap empty)')
      return
    }

    const levels = Math.floor(Math.log2(n)) + 1
    const nodeR = 18
    const levelH = Math.min(55, (120 - 20) / Math.max(levels - 1, 1))

    // compute positions
    const positions = heap.map((val, i) => {
      const depth = Math.floor(Math.log2(i + 1))
      const levelCount = Math.pow(2, depth)
      const levelStart = levelCount - 1
      const posInLevel = i - levelStart
      const x = W * (posInLevel + 0.5) / levelCount
      const y = depth * levelH + nodeR + 8
      return { x, y, val, idx: i }
    })

    // edges
    for (let i = 1; i < n; i++) {
      const p = parentIdx(i)
      svg.append('line')
        .attr('x1', positions[p].x).attr('y1', positions[p].y)
        .attr('x2', positions[i].x).attr('y2', positions[i].y)
        .attr('stroke', '#30363d').attr('stroke-width', 1.5)
    }

    // nodes
    positions.forEach(d => {
      const isHi = hi.has(d.idx)
      const g = svg.append('g').attr('transform', `translate(${d.x},${d.y})`)
      g.append('circle').attr('r', nodeR)
        .attr('fill', isHi ? 'rgba(88,166,255,0.25)' : '#161b22')
        .attr('stroke', isHi ? '#58a6ff' : '#30363d')
        .attr('stroke-width', isHi ? 2 : 1.5)
      g.append('text').attr('text-anchor', 'middle').attr('dominant-baseline', 'central')
        .attr('fill', isHi ? '#58a6ff' : '#e6edf3')
        .attr('font-family', 'JetBrains Mono').attr('font-size', 13).attr('font-weight', '700')
        .text(String(d.val))
    })

    // action label
    const labelY = levels * levelH + nodeR + 18
    svg.append('text').attr('x', W / 2).attr('y', labelY).attr('text-anchor', 'middle')
      .attr('fill', '#8b949e').attr('font-size', 11).attr('font-family', 'JetBrains Mono')
      .text(cur.msg.length > 60 ? cur.msg.substring(0, 60) + '…' : cur.msg)
  }, [step])

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <svg ref={svgRef} className="w-full" height={130} />
      <VisualizerControls step={step} maxSteps={steps.length - 1} isPlaying={isPlaying} onStepForward={stepForward} onStepBack={stepBack} onReset={reset} onTogglePlay={togglePlay} onSpeedChange={setSpeed} />
    </div>
  )
}
