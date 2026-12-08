import { describe, it, expect } from 'vitest'
import {
  classifyTier,
  CATCHMENT_ADJUSTMENT,
  ELDS_ADJUSTMENT,
} from './tiering'
import type { PredictedCutoff } from '@/types'

const cutoff: PredictedCutoff = {
  merit: 240,
  confidence: 0.8,
  predictionDate: '2026-01-15',
  modelVersion: 'v1.0',
}

describe('classifyTier', () => {
  it('returns match when no JAMB score is available', () => {
    expect(classifyTier(null, cutoff, false, false)).toBe('match')
  })

  it('returns safety when 30+ above the cut-off', () => {
    expect(classifyTier(270, cutoff, false, false)).toBe('safety')
    expect(classifyTier(400, cutoff, false, false)).toBe('safety')
  })

  it('returns match when within 10 below the cut-off', () => {
    expect(classifyTier(240, cutoff, false, false)).toBe('match')
    expect(classifyTier(230, cutoff, false, false)).toBe('match')
    expect(classifyTier(260, cutoff, false, false)).toBe('match') // +20, not yet safety
  })

  it('returns reach when more than 10 below the cut-off', () => {
    expect(classifyTier(229, cutoff, false, false)).toBe('reach')
    expect(classifyTier(100, cutoff, false, false)).toBe('reach')
  })

  it('lowers the cut-off by 20 for catchment students', () => {
    // 225 vs merit 240 would be reach (-15), but catchment makes it 220 → match (+5)
    expect(classifyTier(225, cutoff, false, false)).toBe('reach')
    expect(classifyTier(225, cutoff, true, false)).toBe('match')
  })

  it('lowers the cut-off by 30 for ELDS students', () => {
    // 215 vs 240 is reach (-25), but ELDS makes it 210 → match (+5)
    expect(classifyTier(215, cutoff, false, false)).toBe('reach')
    expect(classifyTier(215, cutoff, false, true)).toBe('match')
  })

  it('stacks catchment and ELDS adjustments', () => {
    // 195 vs 240 is reach (-45), with both adjustments effective cut-off is 190 → match (+5)
    expect(classifyTier(195, cutoff, false, false)).toBe('reach')
    expect(classifyTier(195, cutoff, true, true)).toBe('match')
  })

  it('can promote to safety with adjustments', () => {
    // 230 vs 240 = match (+10 below threshold), with catchment 220 → safety (+10)? no: diff +10 → match
    expect(classifyTier(230, cutoff, true, false)).toBe('match')
    // 250 vs 240 = match (+10), with catchment effective 220 → +30 → safety
    expect(classifyTier(250, cutoff, true, false)).toBe('safety')
  })

  it('exposes the adjustment constants', () => {
    expect(CATCHMENT_ADJUSTMENT).toBe(20)
    expect(ELDS_ADJUSTMENT).toBe(30)
  })
})
