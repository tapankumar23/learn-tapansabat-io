import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'
import { useAnimationLoop } from '../../useAnimationLoop'
import { VisualizerControls } from '../../VisualizerControls'
import type { VisualizerProps } from '../../visualizerRegistry'

// Steps animate through 3 data models: relational, document, graph
// 0 - show relational tables (users + positions + companies) with JOIN arrows
// 1 - show document model (nested JSON blob)
// 2 - show graph model (nodes + edges)
// 3 - comparison: highlight tradeoffs

const N_STEPS = 3

type ModelType = 'relational' | 'document' | 'graph'

const MODEL_LABELS: Record<number, ModelType> = {
  0: 'relational',
  1: 'document',
  2: 'graph',
  3: 'graph',
}

const DESCRIPTIONS: Record<number, string> = {
  0: 'Relational: normalize into tables, join via foreign keys (users → positions → companies).',
  1: 'Document: embed related data in one self-contained JSON blob — one fetch, no joins.',
  2: 'Graph: vertices + edges — ideal when everything is related to everything (social, roads).',
  3: 'Graph (Cypher): MATCH (p:Person)-[:BORN_IN]->(c:Country) — traversal-first querying.',
}

function drawRelational(svg: d3.Selection<SVGSVGElement, unknown, null, undefined>, W: number, H: number) {
  const ACCENT = '#58a6ff'
  const AMBER = '#fbbf24'
  const GREEN = '#3fb950'
  const MUTED = '#8b949e'
  const BORDER = '#30363d'

  const tables = [
    { name: 'users', x: 20, color: ACCENT, cols: ['id', 'name'], rows: [['1', 'Alice'], ['2', 'Bob']] },
    { name: 'positions', x: W / 2 - 60, color: AMBER, cols: ['uid', 'title', 'co_id'], rows: [['1', 'Eng', '10'], ['1', 'Intern', '11']] },
    { name: 'companies', x: W - 140, color: GREEN, cols: ['id', 'name'], rows: [['10', 'Acme'], ['11', 'Beta']] },
  ]

  const rowH = 22, colW = 44

  tables.forEach((t) => {
    const tW = t.cols.length * colW
    const tH = (t.rows.length + 1) * rowH
    // header
    svg.append('rect').attr('x', t.x).attr('y', 20).attr('width', tW).attr('height', rowH)
      .attr('rx', 4).attr('fill', `${t.color}22`).attr('stroke', t.color).attr('stroke-width', 1.2)
    svg.append('text').attr('x', t.x + tW / 2).attr('y', 14)
      .attr('text-anchor', 'middle').attr('fill', t.color).attr('font-size', 10).attr('font-family', 'JetBrains Mono, monospace')
      .text(t.name)
    t.cols.forEach((c, ci) => {
      svg.append('text').attr('x', t.x + ci * colW + colW / 2).attr('y', 20 + rowH - 6)
        .attr('text-anchor', 'middle').attr('fill', t.color).attr('font-size', 8).attr('font-family', 'JetBrains Mono, monospace')
        .text(c)
    })
    // body
    svg.append('rect').attr('x', t.x).attr('y', 20 + rowH).attr('width', tW).attr('height', tH - rowH)
      .attr('fill', '#161b22').attr('stroke', BORDER).attr('stroke-width', 1)
    t.rows.forEach((row, ri) => {
      row.forEach((cell, ci) => {
        svg.append('text').attr('x', t.x + ci * colW + colW / 2).attr('y', 20 + rowH + (ri + 1) * rowH - 6)
          .attr('text-anchor', 'middle').attr('fill', '#e6edf3').attr('font-size', 8).attr('font-family', 'JetBrains Mono, monospace')
          .text(cell)
      })
    })
  })

  // JOIN arrows
  const joins = [
    { x1: 20 + 2 * colW, y1: 55, x2: W / 2 - 60, y2: 55, label: 'JOIN uid' },
    { x1: W / 2 - 60 + 3 * colW, y1: 55, x2: W - 140, y2: 55, label: 'JOIN co_id' },
  ]
  joins.forEach(j => {
    svg.append('line').attr('x1', j.x1).attr('y1', j.y1).attr('x2', j.x2).attr('y2', j.y2)
      .attr('stroke', ACCENT).attr('stroke-width', 1.5).attr('stroke-dasharray', '4,3').attr('opacity', 0.7)
    svg.append('text').attr('x', (j.x1 + j.x2) / 2).attr('y', j.y1 - 6)
      .attr('text-anchor', 'middle').attr('fill', MUTED).attr('font-size', 8).attr('font-family', 'JetBrains Mono, monospace')
      .text(j.label)
  })

  svg.append('text').attr('x', W / 2).attr('y', H - 4)
    .attr('text-anchor', 'middle').attr('fill', MUTED).attr('font-size', 11)
    .text('3 tables, 2 JOINs needed to fetch one user\'s full profile')
}

function drawDocument(svg: d3.Selection<SVGSVGElement, unknown, null, undefined>, W: number, H: number) {
  const ACCENT = '#f472b6'
  const GREEN = '#3fb950'
  const MUTED = '#8b949e'
  const docLines = [
    '{ "id": 1, "name": "Alice",',
    '  "positions": [',
    '    { "title": "Eng", "company": "Acme" },',
    '    { "title": "Intern", "company": "Beta" }',
    '  ]',
    '}',
  ]
  const boxX = 30, boxY = 16, boxW = W - 60, lineH = 20
  svg.append('rect').attr('x', boxX).attr('y', boxY).attr('width', boxW)
    .attr('height', docLines.length * lineH + 16).attr('rx', 8)
    .attr('fill', '#0d1117').attr('stroke', ACCENT).attr('stroke-width', 1.5)
  docLines.forEach((line, i) => {
    svg.append('text').attr('x', boxX + 14).attr('y', boxY + 28 + i * lineH)
      .attr('fill', '#e6edf3').attr('font-size', 11).attr('font-family', 'JetBrains Mono, monospace')
      .text(line)
  })

  svg.append('text').attr('x', W / 2).attr('y', H - 12)
    .attr('text-anchor', 'middle').attr('fill', GREEN).attr('font-size', 11)
    .text('One fetch — all data self-contained. No JOINs needed.')
  svg.append('text').attr('x', W / 2).attr('y', H - 0)
    .attr('text-anchor', 'middle').attr('fill', MUTED).attr('font-size', 10)
    .text('Trade-off: many-to-many references become harder.')
}

function drawGraph(svg: d3.Selection<SVGSVGElement, unknown, null, undefined>, W: number, H: number, showQuery: boolean) {
  const PINK = '#f472b6'
  const BLUE = '#58a6ff'
  const GREEN = '#3fb950'
  const MUTED = '#8b949e'

  const nodes = [
    { id: 'Alice', x: 100, y: 80, color: PINK, type: 'Person' },
    { id: 'Bob', x: 100, y: 160, color: PINK, type: 'Person' },
    { id: 'USA', x: W / 2, y: 60, color: BLUE, type: 'Country' },
    { id: 'Europe', x: W / 2, y: 160, color: BLUE, type: 'Location' },
    { id: 'NorthAmerica', x: W - 110, y: 110, color: GREEN, type: 'Continent' },
  ]

  const edges = [
    { from: 'Alice', to: 'USA', label: 'BORN_IN' },
    { from: 'Alice', to: 'Bob', label: 'MARRIED_TO' },
    { from: 'Bob', to: 'Europe', label: 'LIVES_IN' },
    { from: 'USA', to: 'NorthAmerica', label: 'WITHIN' },
  ]

  const nodeMap = new Map(nodes.map(n => [n.id, n]))

  edges.forEach(e => {
    const a = nodeMap.get(e.from)!, b = nodeMap.get(e.to)!
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.sqrt(dx * dx + dy * dy)
    const x1 = a.x + dx / len * 22, y1 = a.y + dy / len * 22
    const x2 = b.x - dx / len * 22, y2 = b.y - dy / len * 22

    const isQueryPath = showQuery && (e.from === 'Alice' && e.to === 'USA')
    svg.append('line').attr('x1', x1).attr('y1', y1).attr('x2', x2).attr('y2', y2)
      .attr('stroke', isQueryPath ? '#58a6ff' : '#30363d').attr('stroke-width', isQueryPath ? 2 : 1.5)
      .attr('marker-end', 'url(#garr)')
    svg.append('text').attr('x', (x1 + x2) / 2).attr('y', (y1 + y2) / 2 - 4)
      .attr('text-anchor', 'middle').attr('fill', MUTED).attr('font-size', 8).attr('font-family', 'JetBrains Mono, monospace')
      .text(e.label)
  })

  nodes.forEach(n => {
    const isHighlighted = showQuery && (n.id === 'Alice' || n.id === 'USA')
    svg.append('circle').attr('cx', n.x).attr('cy', n.y).attr('r', 22)
      .attr('fill', `${n.color}18`).attr('stroke', n.color)
      .attr('stroke-width', isHighlighted ? 2.5 : 1.5)
    svg.append('text').attr('x', n.x).attr('y', n.y + 2)
      .attr('text-anchor', 'middle').attr('fill', n.color).attr('font-size', 8).attr('font-family', 'JetBrains Mono, monospace')
      .text(n.id)
    svg.append('text').attr('x', n.x).attr('y', n.y + 13)
      .attr('text-anchor', 'middle').attr('fill', MUTED).attr('font-size', 7)
      .text(':' + n.type)
  })

  if (showQuery) {
    svg.append('text').attr('x', W / 2).attr('y', H - 4)
      .attr('text-anchor', 'middle').attr('fill', '#58a6ff').attr('font-size', 10).attr('font-family', 'JetBrains Mono, monospace')
      .text('MATCH (p:Person)-[:BORN_IN]->(c:Country) — highlighted path')
  } else {
    svg.append('text').attr('x', W / 2).attr('y', H - 4)
      .attr('text-anchor', 'middle').attr('fill', MUTED).attr('font-size', 10)
      .text('Graph: traversal-first — natural for deeply connected data')
  }
}

export function DataModelsVisualizer(_props: VisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [activeModel, setActiveModel] = useState<ModelType>('relational')
  const { step, isPlaying, stepForward, stepBack, reset, togglePlay, setSpeed } = useAnimationLoop(N_STEPS)

  useEffect(() => {
    setActiveModel(MODEL_LABELS[step] ?? 'relational')
  }, [step])

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const W = svgRef.current.parentElement?.offsetWidth ?? 560
    const H = 220

    // arrow marker for graph
    const defs = svg.append('defs')
    const marker = defs.append('marker')
      .attr('id', 'garr').attr('markerWidth', 7).attr('markerHeight', 7)
      .attr('refX', 5).attr('refY', 3).attr('orient', 'auto')
    marker.append('polygon').attr('points', '0 0,5 3,0 6').attr('fill', '#30363d')

    if (activeModel === 'relational') drawRelational(svg, W, H)
    else if (activeModel === 'document') drawDocument(svg, W, H)
    else drawGraph(svg, W, H, step === 3)
  }, [step, activeModel])

  const modelButtons: { key: ModelType; label: string }[] = [
    { key: 'relational', label: 'Relational' },
    { key: 'document', label: 'Document' },
    { key: 'graph', label: 'Graph' },
  ]

  return (
    <div className="mt-4 bg-[#0d1117] border border-[#30363d] rounded-xl p-4">
      <div className="mb-2 text-xs text-[#8b949e] font-mono">Ch 2 — Data Models: Relational vs Document vs Graph</div>
      <div className="flex gap-2 mb-3">
        {modelButtons.map(b => (
          <button
            key={b.key}
            onClick={() => { setActiveModel(b.key); reset() }}
            className={`px-3 py-1 text-xs rounded border transition-colors ${activeModel === b.key ? 'border-[#58a6ff] text-[#58a6ff] bg-[#58a6ff]/10' : 'border-[#30363d] text-[#8b949e] hover:border-[#58a6ff]'}`}
          >
            {b.label}
          </button>
        ))}
      </div>
      <div className="mb-2 text-xs text-[#8b949e]">{DESCRIPTIONS[step]}</div>
      <svg ref={svgRef} className="w-full" height={220} />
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
