import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../useAnimationLoop'
import { VisualizerControls } from '../VisualizerControls'
import type { VisualizerProps } from '../visualizerRegistry'

type TraversalMode = 'inorder' | 'preorder' | 'postorder'

interface TreeNode {
  val: number
  left: TreeNode | null
  right: TreeNode | null
}

interface NodePos {
  val: number
  id: number
  x: number
  y: number
  parentId: number | null
}

interface BSTStep {
  visitedOrder: number[]   // ids visited so far
  currentId: number | null
  msg: string
}

// BST: insert [5,3,7,1,4,6,8]
function buildBST(): TreeNode {
  function insert(root: TreeNode | null, val: number): TreeNode {
    if (!root) return { val, left: null, right: null }
    if (val < root.val) root.left = insert(root.left, val)
    else root.right = insert(root.right, val)
    return root
  }
  const vals = [5, 3, 7, 1, 4, 6, 8]
  let root: TreeNode | null = null
  for (const v of vals) root = insert(root, v)
  return root!
}

let nodeIdCounter = 0
function assignPositions(node: TreeNode | null, depth: number, lo: number, hi: number, W: number, parentId: number | null, result: NodePos[]) {
  if (!node) return
  const id = nodeIdCounter++
  const x = ((lo + hi) / 2) * W
  const y = depth * 42 + 24
  result.push({ val: node.val, id, x, y, parentId })
  const mid = (lo + hi) / 2
  assignPositions(node.left, depth + 1, lo, mid, W, id, result)
  assignPositions(node.right, depth + 1, mid, hi, W, id, result)
}

function buildTraversalSteps(mode: TraversalMode, positions: NodePos[]): BSTStep[] {
  // Build adjacency from positions
  const byId = new Map<number, NodePos>(positions.map(p => [p.id, p]))
  // Reconstruct tree structure from positions (sorted by id assignment order == preorder)
  // We'll generate traversal order by traversing the BST built in the same order
  const steps: BSTStep[] = [{ visitedOrder: [], currentId: null, msg: `${mode} traversal. Press step.` }]
  const visited: number[] = []

  function getChildren(id: number): [number | null, number | null] {
    const children = positions.filter(p => p.parentId === id)
    const node = byId.get(id)!
    // left child has smaller x, right child has larger x
    const left = children.find(c => c.x < node.x) ?? null
    const right = children.find(c => c.x > node.x) ?? null
    return [left?.id ?? null, right?.id ?? null]
  }

  function traverse(id: number | null) {
    if (id === null) return
    const [l, r] = getChildren(id)
    if (mode === 'preorder') {
      steps.push({ visitedOrder: [...visited], currentId: id, msg: `Visit node ${byId.get(id)!.val} (preorder: root first)` })
      visited.push(id)
    }
    traverse(l)
    if (mode === 'inorder') {
      steps.push({ visitedOrder: [...visited], currentId: id, msg: `Visit node ${byId.get(id)!.val} (inorder: left-root-right)` })
      visited.push(id)
    }
    traverse(r)
    if (mode === 'postorder') {
      steps.push({ visitedOrder: [...visited], currentId: id, msg: `Visit node ${byId.get(id)!.val} (postorder: leaves first)` })
      visited.push(id)
    }
  }

  const root = positions.find(p => p.parentId === null)
  if (root) traverse(root.id)
  steps.push({ visitedOrder: [...visited], currentId: null, msg: `${mode} complete: [${visited.map(id => byId.get(id)!.val).join(', ')}]` })
  return steps
}

const BST_TREE = buildBST()

export function TreesBstVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [mode, setMode] = useState<TraversalMode>('inorder')

  useEffect(() => { nodeIdCounter = 0 }, [])
  nodeIdCounter = 0
  const positions: NodePos[] = []
  assignPositions(BST_TREE, 0, 0, 1, 1, null, positions)
  // normalize x to pixel space later in useEffect

  const steps = buildTraversalSteps(mode, positions)
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(steps.length - 1)

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()
    const W = svgRef.current.parentElement?.offsetWidth ?? 600
    const cur = steps[step]
    const nodeR = 18

    // Scale x positions to actual width
    const scaled = positions.map(p => ({ ...p, x: p.x * W }))
    const byId = new Map<number, typeof scaled[0]>(scaled.map(p => [p.id, p]))

    // edges
    scaled.forEach(p => {
      if (p.parentId !== null) {
        const par = byId.get(p.parentId)!
        svg.append('line').attr('x1', par.x).attr('y1', par.y).attr('x2', p.x).attr('y2', p.y)
          .attr('stroke', '#30363d').attr('stroke-width', 1.5)
      }
    })

    // nodes
    scaled.forEach(p => {
      const isCurrent = cur.currentId === p.id
      const isVisited = cur.visitedOrder.includes(p.id)
      const fill = isCurrent ? 'rgba(74,222,128,0.35)' : isVisited ? 'rgba(88,166,255,0.2)' : '#161b22'
      const stroke = isCurrent ? '#4ade80' : isVisited ? '#58a6ff' : '#30363d'
      const textFill = isCurrent ? '#4ade80' : isVisited ? '#58a6ff' : '#e6edf3'

      svg.append('circle').attr('cx', p.x).attr('cy', p.y).attr('r', nodeR)
        .attr('fill', fill).attr('stroke', stroke).attr('stroke-width', isCurrent ? 2.5 : 1.5)
      svg.append('text').attr('x', p.x).attr('y', p.y + 5).attr('text-anchor', 'middle')
        .attr('fill', textFill).attr('font-size', 13).attr('font-family', 'JetBrains Mono').attr('font-weight', '700').text(p.val)
    })

    // Message
    svg.append('text').attr('x', W / 2).attr('y', 118).attr('text-anchor', 'middle')
      .attr('fill', '#8b949e').attr('font-size', 11).attr('font-family', 'JetBrains Mono')
      .text(cur.msg.length > 64 ? cur.msg.substring(0, 64) + '…' : cur.msg)
  }, [step, mode])

  return (
    <div className="mt-4 bg-bg-card border border-border rounded-xl p-4">
      <div className="flex gap-2 mb-3">
        {(['inorder', 'preorder', 'postorder'] as TraversalMode[]).map(m => (
          <button key={m} onClick={() => { setMode(m); reset() }} className={`px-3 py-1 text-xs rounded border transition-colors ${mode === m ? 'border-green text-green bg-green/10' : 'border-border text-muted hover:border-accent'}`}>{m}</button>
        ))}
      </div>
      <svg ref={svgRef} className="w-full" height={130} />
      <VisualizerControls step={step} maxSteps={steps.length - 1} isPlaying={isPlaying} onStepForward={stepForward} onStepBack={stepBack} onReset={reset} onTogglePlay={togglePlay} onSpeedChange={setSpeed} />
    </div>
  )
}
