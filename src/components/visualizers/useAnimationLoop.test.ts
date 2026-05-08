import { renderHook, act } from '@testing-library/react'
import { useAnimationLoop } from './useAnimationLoop'

describe('useAnimationLoop', () => {
  it('initializes at step 0', () => {
    const { result } = renderHook(() => useAnimationLoop(5))
    expect(result.current.step).toBe(0)
    expect(result.current.isPlaying).toBe(false)
  })
  it('stepForward increments step', () => {
    const { result } = renderHook(() => useAnimationLoop(5))
    act(() => result.current.stepForward())
    expect(result.current.step).toBe(1)
  })
  it('stepBack decrements step', () => {
    const { result } = renderHook(() => useAnimationLoop(5))
    act(() => { result.current.stepForward(); result.current.stepBack() })
    expect(result.current.step).toBe(0)
  })
  it('does not go below step 0', () => {
    const { result } = renderHook(() => useAnimationLoop(5))
    act(() => result.current.stepBack())
    expect(result.current.step).toBe(0)
  })
  it('does not exceed maxSteps', () => {
    const { result } = renderHook(() => useAnimationLoop(2))
    act(() => { result.current.stepForward(); result.current.stepForward(); result.current.stepForward() })
    expect(result.current.step).toBe(2)
  })
  it('reset returns to step 0', () => {
    const { result } = renderHook(() => useAnimationLoop(5))
    act(() => { result.current.stepForward(); result.current.reset() })
    expect(result.current.step).toBe(0)
  })
})
