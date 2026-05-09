import * as d3 from 'd3'

// Shared color constants used across SDI visualizers
export const COLORS = {
  CARD: '#161b22',
  BORDER: '#30363d',
  TEXT: '#e6edf3',
  MUTED: '#8b949e',
  ACCENT: '#58a6ff',
  SUCCESS: '#3fb950',
  WARN: '#f59e0b',
  RED: '#f87171',
} as const

/**
 * Appends a standard arrowhead marker to the SVG defs.
 * @param svg - The D3 SVG selection to append the marker to
 * @param id  - The marker id (referenced via `url(#<id>)`)
 * @param color - The fill color of the arrowhead polygon
 */
export function appendArrowMarker(
  svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
  id: string,
  color: string,
): void {
  let defs = svg.select<SVGDefsElement>('defs')
  if (defs.empty()) {
    defs = svg.append('defs') as unknown as d3.Selection<SVGDefsElement, unknown, null, undefined>
  }
  const marker = (defs as d3.Selection<SVGDefsElement, unknown, null, undefined>)
    .append('marker')
    .attr('id', id)
    .attr('markerWidth', 7)
    .attr('markerHeight', 7)
    .attr('refX', 5)
    .attr('refY', 3)
    .attr('orient', 'auto')
  marker.append('polygon').attr('points', '0 0,5 3,0 6').attr('fill', color)
}
