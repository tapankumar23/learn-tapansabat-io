import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../useAnimationLoop'
import { VisualizerControls } from '../VisualizerControls'
import type { VisualizerProps } from '../visualizerRegistry'

interface TrieNode {
  char: string
  children: Map<string, TrieNode>
  isEnd: boolean
  id: number
}

interface TrieStep {
  insertedSoFar: string[]
  currentWord: string
  highlightPath: number[]   // node ids on current path
  msg: string
}

let trieIdCounter = 0

function makeNode(char: string): TrieNode {
  return { char, children: new Map(), isEnd: false, id: trieIdCounter++ }
}

const WORDS = ['cat', 'car', 'dog', 'do']

function buildTrieSteps(): TrieStep[] {
  trieIdCounter = 0
  const root = makeNode('')
  const steps: TrieStep[] = []
  const inserted: string[] = []

  steps.push({ insertedSoFar: [], currentWord: '', highlightPath: [], msg: 'Trie root. Insert words one by one.' })

  for (const word of WORDS) {
    let node = root
    const path: number[] = [root.id]
    steps.push({ insertedSoFar: [...inserted], currentWord: word, highlightPath: [root.id], msg: `Insert "${word}": start at root.` })

    for (let ci = 0; ci < word.length; ci++) {
      const ch = word[ci]
      if (!node.children.has(ch)) {
        const newNode = makeNode(ch)
        node.children.set(ch, newNode)
        steps.push({
          insertedSoFar: [...inserted],
          currentWord: word,
          highlightPath: [...path],
          msg: `Insert "${word}"[${ci}]='${ch}': create new node '${ch}'.`,
        })
      } else {
        steps.push({
          insertedSoFar: [...inserted],
          currentWord: word,
          highlightPath: [...path],
          msg: `Insert "${word}"[${ci}]='${ch}': node '${ch}' already exists. Traverse.`,
        })
      }
      node = node.children.get(ch)!
      path.push(node.id)
    }

    node.isEnd = true
    steps.push({
      insertedSoFar: [...inserted],
      currentWord: word,
      highlightPath: [...path],
      msg: `Mark "${word}" as complete word (isEnd=true).`,
    })
    inserted.push(word)
  }

  steps.push({ insertedSoFar: [...inserted], currentWord: '', highlightPath: [], msg: `Trie complete. Words: [${inserted.join(', ')}]` })
  return steps
}

// Build trie once to get structure for rendering
function buildTrieForRender(): TrieNode {
  trieIdCounter = 0
  const root = makeNode('')
  for (const word of WORDS) {
    let node = root
    for (const ch of word) {
      if (!node.children.has(ch)) node.children.set(ch, makeNode(ch))
      node = node.children.get(ch)!
    }
    node.isEnd = true
  }
  return root
}

interface FlatNode { node: TrieNode; x: number; y: number; parentId: number | null }

function flattenTrie(root: TrieNode, W: number): FlatNode[] {
  const result: FlatNode[] = []
  const levelH = 38
  const nodeR = 15

  function dfs(n: TrieNode, depth: number, lo: number, hi: number, parentId: number | null) {
    const x = ((lo + hi) / 2) * (W - nodeR * 2) + nodeR
    const y = depth * levelH + nodeR + 8
    result.push({ node: n, x, y, parentId })
    const children = Array.from(n.children.values())
    if (children.length === 0) return
    const step = (hi - lo) / children.length
    children.forEach((child, i) => {
      dfs(child, depth + 1, lo + i * step, lo + (i + 1) * step, n.id)
    })
  }

  dfs(root, 0, 0, 1, null)
  return result
}

const TRIE_ROOT = buildTrieForRender()
const STEPS = buildTrieSteps()

export function TrieVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const steps = STEPS
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(steps.length - 1)

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()
    const W = svgRef.current.parentElement?.offsetWidth ?? 600
    const cur = steps[step]
    const flat = flattenTrie(TRIE_ROOT, W)
    const byId = new Map<number, FlatNode>(flat.map(f => [f.node.id, f]))
    const nodeR = 15

    // edges
    flat.forEach(f => {
      if (f.parentId !== null) {
        const par = byId.get(f.parentId)!
        const isOnPath = cur.highlightPath.includes(f.node.id) && cur.highlightPath.includes(f.parentId)
        svg.append('line').attr('x1', par.x).attr('y1', par.y).attr('x2', f.x).attr('y2', f.y)
          .attr('stroke', isOnPath ? '#a78bfa' : '#30363d').attr('stroke-width', isOnPath ? 2 : 1.5)
      }
    })

    // nodes
    flat.forEach(f => {
      const isOnPath = cur.highlightPath.includes(f.node.id)
      const isRoot = f.parentId === null
      const isEnd = f.node.isEnd
      const fill = isOnPath ? 'rgba(167,139,250,0.3)' : isEnd ? 'rgba(74,222,128,0.15)' : '#161b22'
      const stroke = isOnPath ? '#a78bfa' : isEnd ? '#4ade80' : '#30363d'

      svg.append('circle').attr('cx', f.x).attr('cy', f.y).attr('r', nodeR)
        .attr('fill', fill).attr('stroke', stroke).attr('stroke-width', isOnPath ? 2 : 1.5)
      svg.append('text').attr('x', f.x).attr('y', f.y + 5).attr('text-anchor', 'middle')
        .attr('fill', isOnPath ? '#a78bfa' : isRoot ? '#8b949e' : '#e6edf3')
        .attr('font-size', 12).attr('font-family', 'JetBrains Mono').attr('font-weight', '700')
        .text(isRoot ? '∅' : f.node.char)

      if (isEnd) {
        svg.append('circle').attr('cx', f.x + nodeR - 4).attr('cy', f.y - nodeR + 4).attr('r', 4)
          .attr('fill', '#4ade80')
      }
    })

    // Message
    const maxY = Math.max(...flat.map(f => f.y))
    const descY = maxY + nodeR + 16
    svg.append('text').attr('x', W / 2).attr('y', Math.min(descY, 118)).attr('text-anchor', 'middle')
      .attr('fill', '#8b949e').attr('font-size', 11).attr('font-family', 'JetBrains Mono')
      .text(cur.msg.length > 62 ? cur.msg.substring(0, 62) + '…' : cur.msg)
  }, [step])

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <svg ref={svgRef} className="w-full" height={130} />
      <VisualizerControls step={step} maxSteps={steps.length - 1} isPlaying={isPlaying} onStepForward={stepForward} onStepBack={stepBack} onReset={reset} onTogglePlay={togglePlay} onSpeedChange={setSpeed} />
    </div>
  )
}
