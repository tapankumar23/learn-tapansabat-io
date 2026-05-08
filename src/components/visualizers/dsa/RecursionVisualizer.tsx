import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../useAnimationLoop'
import { VisualizerControls } from '../VisualizerControls'
import type { VisualizerProps } from '../visualizerRegistry'

type Example = 'permutations' | 'subsequences' | 'parens'

interface TreeStep {
  nodeKey: string
  parentKey: string | null
  label: string
  isResult: boolean
  call: string
  depth: number
  results: number
}

function buildPermSteps(n: number): TreeStep[] {
  const steps: TreeStep[] = []
  const arr = Array.from({ length: n }, (_, i) => i + 1)
  let results = 0

  function permute(a: number[], start: number, depth: number, parentKey: string | null): void {
    const key = `${start}-${a.join(',')}`
    steps.push({ nodeKey: key, parentKey, label: `[${a.slice(0, 3).join(',')}]`, isResult: false, call: `perm(start=${start})`, depth, results })
    if (start === a.length) {
      results++
      steps.push({ nodeKey: key, parentKey, label: `[${a.join(',')}]`, isResult: true, call: `result: [${a.join(',')}]`, depth, results })
      return
    }
    for (let i = start; i < a.length; i++) {
      const b = a.slice()
      ;[b[start], b[i]] = [b[i], b[start]]
      permute(b, start + 1, depth + 1, key)
    }
  }

  permute(arr, 0, 0, null)
  return steps
}

function buildSubseqSteps(n: number): TreeStep[] {
  const steps: TreeStep[] = []
  const arr = Array.from({ length: n }, (_, i) => i + 1)
  let results = 0

  function subseq(idx: number, cur: number[], depth: number, parentKey: string | null): void {
    const key = `${idx}-[${cur.join(',')}]`
    steps.push({ nodeKey: key, parentKey, label: `[${cur.join(',')}]`, isResult: false, call: `subseq(idx=${idx})`, depth, results })
    if (idx === arr.length) {
      results++
      steps.push({ nodeKey: key, parentKey, label: `[${cur.join(',')}]`, isResult: true, call: `result: [${cur.join(',')}]`, depth, results })
      return
    }
    subseq(idx + 1, [...cur, arr[idx]], depth + 1, key)
    subseq(idx + 1, cur.slice(), depth + 1, key)
  }

  subseq(0, [], 0, null)
  return steps
}

function buildParensSteps(n: number): TreeStep[] {
  const steps: TreeStep[] = []
  let results = 0

  function genParens(open: number, close: number, cur: string, depth: number, parentKey: string | null): void {
    const key = `${open}-${close}-${cur}`
    steps.push({ nodeKey: key, parentKey, label: cur.length <= 6 ? cur : cur.slice(0, 6), isResult: false, call: `gen(o=${open},c=${close})`, depth, results })
    if (cur.length === 2 * n) {
      results++
      steps.push({ nodeKey: key, parentKey, label: cur, isResult: true, call: `result: "${cur}"`, depth, results })
      return
    }
    if (open < n) genParens(open + 1, close, cur + '(', depth + 1, key)
    if (close < open) genParens(open, close + 1, cur + ')', depth + 1, key)
  }

  genParens(0, 0, '', 0, null)
  return steps
}

export function RecursionVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [example, setExample] = useState<Example>('permutations')

  const steps = example === 'permutations' ? buildPermSteps(3)
    : example === 'subsequences' ? buildSubseqSteps(3)
    : buildParensSteps(3)

  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(steps.length - 1)

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const W = svgRef.current.parentElement?.offsetWidth ?? 600
    const H = 200

    const seenNodes = new Map<string, { key: string; parentKey: string | null; label: string; isResult: boolean; isActive: boolean }>()
    const seenEdges = new Map<string, { source: string; target: string; isActive: boolean }>()

    for (let i = 0; i <= step && i < steps.length; i++) {
      const s = steps[i]
      if (!seenNodes.has(s.nodeKey)) {
        seenNodes.set(s.nodeKey, { key: s.nodeKey, parentKey: s.parentKey, label: s.label, isResult: s.isResult, isActive: false })
      }
      if (i === step) {
        const n = seenNodes.get(s.nodeKey)!
        n.isActive = true
      }
      if (s.parentKey && seenNodes.has(s.parentKey)) {
        const eKey = `${s.parentKey}>${s.nodeKey}`
        if (!seenEdges.has(eKey)) {
          seenEdges.set(eKey, { source: s.parentKey, target: s.nodeKey, isActive: i === step })
        }
      }
    }

    const nodes = Array.from(seenNodes.values())
    if (!nodes.length) return

    interface HierNode { key: string; parentKey: string | null; label: string; isResult: boolean; isActive: boolean; children: HierNode[] }

    const roots = nodes.filter(nd => !nd.parentKey || !seenNodes.has(nd.parentKey))
    if (!roots.length) return

    function buildHier(node: typeof nodes[0]): HierNode {
      const children = nodes.filter(nd => nd.parentKey === node.key)
      return { ...node, children: children.map(buildHier) }
    }

    const hierData = d3.hierarchy(buildHier(roots[0]))
    const nodeCount = nodes.length
    const treeW = Math.min(W - 40, Math.max(250, nodeCount * 36))
    const treeLayout = d3.tree<HierNode>().size([treeW, H - 50]).separation(() => 1)
    treeLayout(hierData)

    const g = svg.append('g').attr('transform', 'translate(20,20)')

    g.selectAll<SVGPathElement, d3.HierarchyLink<HierNode>>('path')
      .data(hierData.links())
      .enter().append('path')
      .attr('d', d3.linkVertical<d3.HierarchyLink<HierNode>, d3.HierarchyPointNode<HierNode>>()
        .x(d => d.x)
        .y(d => d.y))
      .attr('stroke', d => {
        const ek = `${d.source.data.key}>${d.target.data.key}`
        const e = seenEdges.get(ek)
        return e?.isActive ? '#a78bfa' : '#30363d'
      })
      .attr('stroke-width', d => {
        const ek = `${d.source.data.key}>${d.target.data.key}`
        return seenEdges.get(ek)?.isActive ? 2 : 1.2
      })
      .attr('fill', 'none')

    const ng = g.selectAll<SVGGElement, d3.HierarchyPointNode<HierNode>>('g.nd')
      .data(hierData.descendants())
      .enter().append('g')
      .attr('transform', d => `translate(${d.x},${d.y})`)

    ng.append('circle').attr('r', 14)
      .attr('fill', d => {
        if (d.data.isActive) return 'rgba(167,139,250,0.25)'
        if (d.data.isResult) return 'rgba(74,222,128,0.12)'
        return '#161b22'
      })
      .attr('stroke', d => {
        if (d.data.isActive) return '#a78bfa'
        if (d.data.isResult) return '#4ade80'
        return '#30363d'
      })
      .attr('stroke-width', d => d.data.isActive ? 2 : 1.5)

    ng.append('text')
      .attr('text-anchor', 'middle').attr('dominant-baseline', 'middle')
      .attr('font-family', 'JetBrains Mono,monospace').attr('font-size', '8px')
      .attr('fill', d => {
        if (d.data.isActive) return '#a78bfa'
        if (d.data.isResult) return '#4ade80'
        return '#8b949e'
      })
      .text(d => {
        const l = d.data.label ?? ''
        return l.length > 7 ? l.slice(0, 7) : l
      })

    const cur = steps[step]
    svg.append('text').attr('x', W / 2).attr('y', H - 10).attr('text-anchor', 'middle')
      .attr('fill', '#8b949e').attr('font-size', 10).text(`${cur.call} | depth=${cur.depth} | results=${cur.results}`)
  }, [step, example])

  const EXAMPLES: { value: Example; label: string }[] = [
    { value: 'permutations', label: 'Permutations [1,2,3]' },
    { value: 'subsequences', label: 'Subsequences [1,2,3]' },
    { value: 'parens', label: 'Balanced Parens n=3' },
  ]

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <div className="flex gap-2 mb-4 flex-wrap">
        {EXAMPLES.map(e => (
          <button key={e.value} onClick={() => { setExample(e.value); reset() }}
            className={`px-3 py-1 text-xs rounded border transition-colors ${example === e.value ? 'border-accent text-accent bg-accent/10' : 'border-border text-muted hover:border-accent'}`}>
            {e.label}
          </button>
        ))}
      </div>
      <svg ref={svgRef} className="w-full" height={210} />
      <VisualizerControls step={step} maxSteps={steps.length - 1} isPlaying={isPlaying} onStepForward={stepForward} onStepBack={stepBack} onReset={reset} onTogglePlay={togglePlay} onSpeedChange={setSpeed} />
    </div>
  )
}
