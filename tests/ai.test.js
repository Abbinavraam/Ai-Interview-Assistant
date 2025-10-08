import { describe, it, expect } from 'vitest'
import { scoreAnswer } from '../src/utils/ai'

describe('AI scoring', () => {
  it('returns 0 for empty answer', () => {
    expect(scoreAnswer('What is JSX?', '')).toBe(0)
  })
  it('rewards keyword presence', () => {
    const s = scoreAnswer('Explain props vs state', 'Props are passed from parent. State is local. Use hooks.')
    expect(s).toBeGreaterThan(0)
  })
})
