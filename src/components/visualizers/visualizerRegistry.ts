import type { ComponentType } from 'react'

export interface VisualizerProps {
  data?: unknown    // each visualizer casts this to its own concrete type internally
}

const registry = new Map<string, ComponentType<VisualizerProps>>()

export function getVisualizer(key: string): ComponentType<VisualizerProps> | null {
  return registry.get(key) ?? null
}
