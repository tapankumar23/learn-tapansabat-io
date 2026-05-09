import * as d3 from 'd3'

// Shared color constants used across DDIA visualizers
export const COLORS = {
  BLUE: '#58a6ff',
  GREEN: '#3fb950',
  AMBER: '#fbbf24',
  ORANGE: '#fb923c',
  DANGER: '#f87171',
  VIOLET: '#a78bfa',
  PINK: '#f472b6',
  ACCENT_GREEN: '#34d399',
  MUTED: '#8b949e',
  BORDER: '#30363d',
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
