import { useState, useEffect, useCallback, useRef } from 'react'

export interface AnimationLoop {
  step: number
  isPlaying: boolean
  maxSteps: number
  stepForward: () => void
  stepBack: () => void
  reset: () => void
  togglePlay: () => void
  setSpeed: (ms: number) => void
}

export function useAnimationLoop(maxSteps: number, initialSpeed = 700): AnimationLoop {
  const [step, setStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeedState] = useState(initialSpeed)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const stepForward = useCallback(() => {
    setStep((s) => Math.min(s + 1, maxSteps))
  }, [maxSteps])

  const stepBack = useCallback(() => {
    setStep((s) => Math.max(s - 1, 0))
  }, [])

  const reset = useCallback(() => {
    setStep(0)
    setIsPlaying(false)
  }, [])

  const togglePlay = useCallback(() => {
    setIsPlaying((p) => !p)
  }, [])

  const setSpeed = useCallback((ms: number) => {
    setSpeedState(ms)
  }, [])

  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        setStep((s) => {
          if (s >= maxSteps) { setIsPlaying(false); return s }
          return s + 1
        })
      }, speed)
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [isPlaying, speed, maxSteps])

  return { step, isPlaying, maxSteps, stepForward, stepBack, reset, togglePlay, setSpeed }
}
