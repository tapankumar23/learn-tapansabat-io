interface VisualizerControlsProps {
  step: number
  maxSteps: number
  isPlaying: boolean
  onStepForward: () => void
  onStepBack: () => void
  onReset: () => void
  onTogglePlay: () => void
  onSpeedChange: (ms: number) => void
}

export function VisualizerControls({
  step, maxSteps, isPlaying,
  onStepForward, onStepBack, onReset, onTogglePlay, onSpeedChange,
}: VisualizerControlsProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 mt-3">
      <button onClick={onReset} className="px-3 py-1.5 text-xs bg-bg-card border border-border rounded hover:border-accent hover:text-accent transition-colors text-muted">Reset</button>
      <button onClick={onStepBack} className="px-3 py-1.5 text-xs bg-bg-card border border-border rounded hover:border-accent hover:text-accent transition-colors text-muted">← Back</button>
      <button onClick={onTogglePlay} className="px-3 py-1.5 text-xs bg-accent text-bg font-semibold rounded hover:opacity-90 transition-opacity">
        {isPlaying ? 'Pause' : 'Play'}
      </button>
      <button onClick={onStepForward} className="px-3 py-1.5 text-xs bg-bg-card border border-border rounded hover:border-accent hover:text-accent transition-colors text-muted">Step →</button>
      <div className="flex items-center gap-2 text-xs text-muted ml-auto">
        <span>Speed</span>
        <input type="range" min={200} max={1500} step={100} defaultValue={700}
          onChange={(e) => onSpeedChange(Number(e.target.value))}
          className="w-24 accent-accent" />
        <span className="font-mono text-text">{step} / {maxSteps}</span>
      </div>
    </div>
  )
}
