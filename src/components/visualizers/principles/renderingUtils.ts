/**
 * Shared D3 rendering utilities for principles visualizers.
 * Only contains helpers used in 2+ visualizer files.
 */
import * as d3 from 'd3'

// ─── Layout constants ────────────────────────────────────────────────────────

export const FONT_FAMILY = 'JetBrains Mono'

/** Font sizes used across visualizers */
export const FONT_SIZE = {
  code: 11,        // code lines, panel labels
  small: 10,       // badge labels, subtitles, edge labels
  tiny: 9,         // edge labels in graph views
  header: 13,      // step/pattern headings
  headerLg: 14,    // large headings (OoDesign title)
  note: 11,        // bottom note text
} as const

/** Common semantic colours */
export const COLOR = {
  codeFg: '#e6edf3',    // code text
  muted: '#8b949e',     // secondary text / edges
  beforeStroke: '#f87171',
  afterStroke: '#4ade80',
  beforeFill: 'rgba(248,113,113,0.08)',
  afterFill: 'rgba(74,222,128,0.08)',
  panelBg: '#161b22',
  panelBgDark: '#0d1117',
  panelBorder: '#30363d',
} as const

/** Standard code-line step height (pixels between baselines) */
export const CODE_LINE_HEIGHT = 18

// ─── Type aliases ────────────────────────────────────────────────────────────

type SVGSelection = d3.Selection<SVGSVGElement, unknown, null, undefined>
type GSelection = d3.Selection<SVGGElement | SVGSVGElement, unknown, null, undefined>

// ─── Text helpers ────────────────────────────────────────────────────────────

/** Append a mono-spaced code text node. */
export function appendMonoText(
  svg: SVGSelection | GSelection,
  x: number,
  y: number,
  fill: string,
  fontSize: number,
  text: string,
  extra?: Partial<{ textAnchor: string; fontWeight: number | string }>,
): d3.Selection<SVGTextElement, unknown, null, undefined> {
  const el = (svg as SVGSelection)
    .append('text')
    .attr('x', x)
    .attr('y', y)
    .attr('fill', fill)
    .attr('font-size', fontSize)
    .attr('font-family', FONT_FAMILY)
    .text(text)
  if (extra?.textAnchor) el.attr('text-anchor', extra.textAnchor)
  if (extra?.fontWeight != null) el.attr('font-weight', extra.fontWeight)
  return el
}

/** Append a plain (non-mono) text node. */
export function appendText(
  svg: SVGSelection | GSelection,
  x: number,
  y: number,
  fill: string,
  fontSize: number,
  text: string,
  extra?: Partial<{ textAnchor: string; fontWeight: number | string }>,
): d3.Selection<SVGTextElement, unknown, null, undefined> {
  const el = (svg as SVGSelection)
    .append('text')
    .attr('x', x)
    .attr('y', y)
    .attr('fill', fill)
    .attr('font-size', fontSize)
    .text(text)
  if (extra?.textAnchor) el.attr('text-anchor', extra.textAnchor)
  if (extra?.fontWeight != null) el.attr('font-weight', extra.fontWeight)
  return el
}

// ─── Panel helpers ───────────────────────────────────────────────────────────

/** Draw a rounded background panel rect. */
export function appendPanel(
  svg: SVGSelection | GSelection,
  x: number,
  y: number,
  width: number,
  height: number,
  fill: string,
  stroke: string,
  rx = 6,
): d3.Selection<SVGRectElement, unknown, null, undefined> {
  return (svg as SVGSelection)
    .append('rect')
    .attr('x', x)
    .attr('y', y)
    .attr('width', width)
    .attr('height', height)
    .attr('rx', rx)
    .attr('fill', fill)
    .attr('stroke', stroke)
}

// ─── Before/After panel pair ─────────────────────────────────────────────────

export interface BeforeAfterConfig {
  svg: SVGSelection | GSelection
  leftX: number
  rightX: number
  panelY: number
  colW: number
  panelH: number
  beforeLines: string[]
  afterLines: string[]
  /** 0-based indices of lines to highlight in each panel */
  highlightBefore?: number[]
  highlightAfter?: number[]
  /** y offset from panelY where first code line baseline lands */
  codeStartY: number
  /** step height between baselines */
  lineHeight?: number
}

/**
 * Render a before/after code panel pair (panels + BEFORE/AFTER labels + code lines).
 * Used by CleanCode, DryKissYagni, and RefactoringPatterns.
 */
export function renderBeforeAfterPanels(cfg: BeforeAfterConfig): void {
  const {
    svg,
    leftX,
    rightX,
    panelY,
    colW,
    panelH,
    beforeLines,
    afterLines,
    highlightBefore = [],
    highlightAfter = [],
    codeStartY,
    lineHeight = CODE_LINE_HEIGHT,
  } = cfg

  // Panel backgrounds
  appendPanel(svg, leftX, panelY, colW, panelH, COLOR.beforeFill, COLOR.beforeStroke)
  appendPanel(svg, rightX, panelY, colW, panelH, COLOR.afterFill, COLOR.afterStroke)

  // Labels
  appendMonoText(svg, leftX + 8, panelY + 16, COLOR.beforeStroke, FONT_SIZE.code, 'BEFORE')
  appendMonoText(svg, rightX + 8, panelY + 16, COLOR.afterStroke, FONT_SIZE.code, 'AFTER')

  // Code lines
  beforeLines.forEach((line, i) => {
    const isHL = highlightBefore.includes(i)
    if (isHL) {
      appendPanel(
        svg,
        leftX,
        panelY + (codeStartY - panelY) - (lineHeight - 2) + i * lineHeight,
        colW,
        lineHeight,
        'rgba(248,113,113,0.12)',
        'none',
      )
    }
    appendMonoText(
      svg,
      leftX + (isHL ? 6 : 8),
      panelY + codeStartY + i * lineHeight,
      isHL ? COLOR.beforeStroke : COLOR.codeFg,
      FONT_SIZE.code,
      line,
    )
  })

  afterLines.forEach((line, i) => {
    const isHL = highlightAfter.includes(i)
    if (isHL) {
      appendPanel(
        svg,
        rightX,
        panelY + (codeStartY - panelY) - (lineHeight - 2) + i * lineHeight,
        colW,
        lineHeight,
        'rgba(74,222,128,0.12)',
        'none',
      )
    }
    appendMonoText(
      svg,
      rightX + (isHL ? 6 : 8),
      panelY + codeStartY + i * lineHeight,
      isHL ? COLOR.afterStroke : COLOR.codeFg,
      FONT_SIZE.code,
      line,
    )
  })
}

// ─── Arrow marker defs ───────────────────────────────────────────────────────

/** Append SVG <defs> with named arrowhead markers. */
export function appendArrowMarkers(
  svg: SVGSelection,
  markers: Array<{ id: string; fill: string }>,
  markerSize = 6,
): void {
  const defs = svg.append('defs')
  markers.forEach(({ id, fill }) => {
    defs
      .append('marker')
      .attr('id', id)
      .attr('viewBox', '0 0 8 8')
      .attr('refX', 8)
      .attr('refY', 4)
      .attr('markerWidth', markerSize)
      .attr('markerHeight', markerSize)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,0 L0,8 L8,4 z')
      .attr('fill', fill)
  })
}

// ─── Node box rendering ──────────────────────────────────────────────────────

export interface NodeBox {
  x: number
  y: number
  label: string
  color: string
  stereotype?: string
}

/**
 * Render a rectangular class/node box with optional stereotype and multi-line label.
 * Used by OoDesign and SolidPrinciples.
 *
 * @param lineStartOffset - Y offset from nd.y where the first label line baseline lands.
 *   Defaults to 18 (no stereotype) or 22 (with stereotype). Pass explicitly when the
 *   original code used a different starting offset (e.g. 20 in SolidPrinciples).
 */
export function renderNodeBox(
  svg: SVGSelection | GSelection,
  nd: NodeBox,
  bw: number,
  lineHeightInner = 14,
  lineStartOffset?: number,
): void {
  const lines = nd.label.split('\n')
  const bh = 30 + (lines.length - 1) * lineHeightInner
  appendPanel(svg, nd.x - bw / 2, nd.y, bw, bh, COLOR.panelBg, nd.color, 5)

  if (nd.stereotype) {
    appendText(svg, nd.x, nd.y + 12, COLOR.muted, 8, `«${nd.stereotype}»`, {
      textAnchor: 'middle',
    })
  }

  const startY = lineStartOffset ?? (nd.stereotype ? 22 : 18)
  lines.forEach((ln, li) => {
    appendMonoText(
      svg,
      nd.x,
      nd.y + startY + li * lineHeightInner,
      nd.color,
      FONT_SIZE.code,
      ln,
      { textAnchor: 'middle' },
    )
  })
}
