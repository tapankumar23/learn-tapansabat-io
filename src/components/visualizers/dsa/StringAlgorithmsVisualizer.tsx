import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../useAnimationLoop'
import { VisualizerControls } from '../VisualizerControls'
import type { VisualizerProps } from '../visualizerRegistry'

// KMP pattern matching walkthrough: text = "aabaabaaa", pattern = "aabaaa"
interface KmpStep {
  desc: string
  phase: 'failure' | 'search' | 'match' | 'done'
  textIdx: number
  patIdx: number
  failure: number[]
  matches: number[]
  action: string
}

const KMP_TEXT = 'aabaabaaa'
const KMP_PAT = 'aabaaa'

function buildFailure(p: string): number[] {
  const m = p.length
  const f = new Array<number>(m).fill(0)
  let k = 0
  for (let i = 1; i < m; i++) {
    while (k > 0 && p[k] !== p[i]) k = f[k - 1]
    if (p[k] === p[i]) k++
    f[i] = k
  }
  return f
}

function buildSteps(): KmpStep[] {
  const f = buildFailure(KMP_PAT)
  const steps: KmpStep[] = []

  steps.push({
    phase: 'failure',
    desc: `Build failure[] for pattern "${KMP_PAT}". failure = [${f.join(', ')}]`,
    textIdx: -1,
    patIdx: -1,
    failure: f.slice(),
    matches: [],
    action: 'init',
  })

  let k = 0
  let cmps = 0
  const matchList: number[] = []

  for (let i = 0; i < KMP_TEXT.length; i++) {
    while (k > 0 && KMP_PAT[k] !== KMP_TEXT[i]) {
      steps.push({
        phase: 'search',
        desc: `Mismatch text[${i}]="${KMP_TEXT[i]}" ≠ pattern[${k}]="${KMP_PAT[k]}". Shift j via failure[${k - 1}]=${f[k - 1]}`,
        textIdx: i,
        patIdx: k,
        failure: f.slice(),
        matches: matchList.slice(),
        action: 'mismatch→shift',
      })
      k = f[k - 1]
      cmps++
    }
    cmps++
    if (KMP_PAT[k] === KMP_TEXT[i]) {
      steps.push({
        phase: 'search',
        desc: `Match: text[${i}]="${KMP_TEXT[i]}" = pattern[${k}]"${KMP_PAT[k]}". Advance both i→${i + 1}, j→${k + 1}`,
        textIdx: i,
        patIdx: k,
        failure: f.slice(),
        matches: matchList.slice(),
        action: 'match',
      })
      k++
    } else {
      steps.push({
        phase: 'search',
        desc: `Mismatch text[${i}]="${KMP_TEXT[i]}" ≠ pattern[0]="${KMP_PAT[0]}". j stays 0, advance i→${i + 1}`,
        textIdx: i,
        patIdx: k,
        failure: f.slice(),
        matches: matchList.slice(),
        action: 'mismatch',
      })
    }
    if (k === KMP_PAT.length) {
      const matchStart = i - k + 1
      matchList.push(matchStart)
      steps.push({
        phase: 'match',
        desc: `Full match found at index ${matchStart}! Reset j via failure[${k - 1}]=${f[k - 1]}`,
        textIdx: i,
        patIdx: k - 1,
        failure: f.slice(),
        matches: matchList.slice(),
        action: `MATCH@${matchStart}`,
      })
      k = f[k - 1]
    }
  }

  steps.push({
    phase: 'done',
    desc: `Done. Found ${matchList.length} match(es) at [${matchList.join(', ')}]. KMP: O(n+m) comparisons.`,
    textIdx: KMP_TEXT.length,
    patIdx: k,
    failure: f.slice(),
    matches: matchList.slice(),
    action: 'complete',
  })

  return steps
}

const STEPS = buildSteps()

const C = {
  bg: '#161b22',
  border: '#30363d',
  text: '#e6edf3',
  muted: '#8b949e',
  green: '#4ade80',
  blue: '#58a6ff',
  amber: '#f59e0b',
  red: '#f87171',
  cyan: '#67e8f9',
}

const CELL_W = 32
const CELL_H = 30
const CELL_R = 5

export function StringAlgorithmsVisualizer(_props: VisualizerProps) {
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
    const tn = KMP_TEXT.length
    const pm = KMP_PAT.length
    const xOff = 36

    // ── Text row (y=8) ──
    svg
      .append('text')
      .attr('x', 4)
      .attr('y', 8 + CELL_H / 2 + 5)
      .attr('fill', C.muted)
      .attr('font-size', 9)
      .attr('font-family', 'JetBrains Mono, monospace')
      .text('text')

    for (let ci = 0; ci < tn; ci++) {
      const cx = xOff + ci * (CELL_W + 2)
      let fill = C.bg
      let stroke = C.border
      let textColor = C.text

      if (st.phase !== 'failure' && ci === st.textIdx) {
        fill = st.phase === 'match' ? 'rgba(74,222,128,0.18)' : 'rgba(103,232,249,0.2)'
        stroke = st.phase === 'match' ? C.green : C.cyan
        textColor = st.phase === 'match' ? C.green : C.cyan
      }
      for (const mstart of st.matches) {
        if (ci >= mstart && ci < mstart + pm) {
          fill = 'rgba(74,222,128,0.12)'
          stroke = C.green
          textColor = C.green
        }
      }

      svg
        .append('rect')
        .attr('x', cx)
        .attr('y', 8)
        .attr('width', CELL_W)
        .attr('height', CELL_H)
        .attr('rx', CELL_R)
        .attr('fill', fill)
        .attr('stroke', stroke)
        .attr('stroke-width', 1.5)

      svg
        .append('text')
        .attr('x', cx + CELL_W / 2)
        .attr('y', 8 + CELL_H / 2 + 5)
        .attr('text-anchor', 'middle')
        .attr('fill', textColor)
        .attr('font-size', 12)
        .attr('font-family', 'JetBrains Mono, monospace')
        .attr('font-weight', '600')
        .text(KMP_TEXT[ci])

      // index label above
      svg
        .append('text')
        .attr('x', cx + CELL_W / 2)
        .attr('y', 6)
        .attr('text-anchor', 'middle')
        .attr('fill', C.muted)
        .attr('font-size', 8)
        .attr('font-family', 'JetBrains Mono, monospace')
        .text(ci)
    }

    // ── Pattern row — aligned with text (y=52) ──
    svg
      .append('text')
      .attr('x', 4)
      .attr('y', 52 + CELL_H / 2 + 5)
      .attr('fill', C.muted)
      .attr('font-size', 9)
      .attr('font-family', 'JetBrains Mono, monospace')
      .text('pat')

    for (let ci = 0; ci < pm; ci++) {
      const alignedStart =
        st.phase !== 'failure' && st.textIdx >= 0 ? st.textIdx - st.patIdx : 0
      const aligned = alignedStart + ci
      const cx = xOff + aligned * (CELL_W + 2)

      let fill = C.bg
      let stroke = C.border
      let textColor = C.text

      if (st.phase !== 'failure' && ci === st.patIdx) {
        const isMismatch = st.action === 'mismatch→shift' || st.action === 'mismatch'
        fill = isMismatch ? 'rgba(248,113,113,0.2)' : 'rgba(103,232,249,0.2)'
        stroke = isMismatch ? C.red : C.cyan
        textColor = isMismatch ? C.red : C.cyan
      }
      if (st.phase === 'match' && ci <= st.patIdx) {
        fill = 'rgba(74,222,128,0.2)'
        stroke = C.green
        textColor = C.green
      }

      svg
        .append('rect')
        .attr('x', cx)
        .attr('y', 52)
        .attr('width', CELL_W)
        .attr('height', CELL_H)
        .attr('rx', CELL_R)
        .attr('fill', fill)
        .attr('stroke', stroke)
        .attr('stroke-width', 1.5)

      svg
        .append('text')
        .attr('x', cx + CELL_W / 2)
        .attr('y', 52 + CELL_H / 2 + 5)
        .attr('text-anchor', 'middle')
        .attr('fill', textColor)
        .attr('font-size', 12)
        .attr('font-family', 'JetBrains Mono, monospace')
        .attr('font-weight', '600')
        .text(KMP_PAT[ci])
    }

    // ── Failure array row (y=96) ──
    svg
      .append('text')
      .attr('x', 4)
      .attr('y', 96 + CELL_H / 2 + 5)
      .attr('fill', C.muted)
      .attr('font-size', 9)
      .attr('font-family', 'JetBrains Mono, monospace')
      .text('f[]')

    for (let ci = 0; ci < pm; ci++) {
      const cx = xOff + ci * (CELL_W + 2)
      svg
        .append('rect')
        .attr('x', cx)
        .attr('y', 96)
        .attr('width', CELL_W)
        .attr('height', CELL_H)
        .attr('rx', CELL_R)
        .attr('fill', '#0d1117')
        .attr('stroke', C.border)
        .attr('stroke-width', 1)

      svg
        .append('text')
        .attr('x', cx + CELL_W / 2)
        .attr('y', 96 + CELL_H / 2 + 5)
        .attr('text-anchor', 'middle')
        .attr('fill', C.amber)
        .attr('font-size', 11)
        .attr('font-family', 'JetBrains Mono, monospace')
        .text(st.failure[ci] !== undefined ? String(st.failure[ci]) : '?')
    }

    // Description / matches
    const matchStr =
      st.matches.length > 0
        ? `  matches: [${st.matches.join(', ')}]`
        : ''
    const descFull = st.desc + matchStr
    svg
      .append('text')
      .attr('x', W / 2)
      .attr('y', H - 2)
      .attr('text-anchor', 'middle')
      .attr('fill', st.phase === 'done' ? C.green : C.muted)
      .attr('font-size', 9.5)
      .attr('font-family', 'JetBrains Mono, monospace')
      .text(descFull.length > 90 ? descFull.substring(0, 90) + '…' : descFull)
  }, [step])

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <div className="flex flex-wrap gap-3 mb-2 text-xs font-mono text-muted">
        <span>
          <span
            className="inline-block w-3 h-3 rounded mr-1 align-middle"
            style={{ background: 'rgba(103,232,249,0.2)', border: `1.5px solid #67e8f9` }}
          />
          Active char
        </span>
        <span>
          <span
            className="inline-block w-3 h-3 rounded mr-1 align-middle"
            style={{ background: 'rgba(248,113,113,0.2)', border: `1.5px solid #f87171` }}
          />
          Mismatch
        </span>
        <span>
          <span
            className="inline-block w-3 h-3 rounded mr-1 align-middle"
            style={{ background: 'rgba(74,222,128,0.18)', border: `1.5px solid #4ade80` }}
          />
          Match
        </span>
        <span className="ml-1">KMP on "{KMP_TEXT}" vs "{KMP_PAT}" — f[] = failure function</span>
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
