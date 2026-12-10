import type { PredictedCutoff, Tier } from '@/types'

/** Catchment quota effectively lowers the cut-off by 20 points. */
export const CATCHMENT_ADJUSTMENT = 20
/** ELDS quota effectively lowers the cut-off by 30 points. */
export const ELDS_ADJUSTMENT = 30

/**
 * Classify a course as match / reach / safety for a user.
 *
 * Without a JAMB score, everything is a neutral "match".
 * Otherwise compare JAMB against the effective cut-off
 * (merit minus catchment and ELDS adjustments):
 *  - diff >= +30 → safety (comfortably above)
 *  - diff >= -10 → match  (close to the cut-off)
 *  - otherwise  → reach  (below the cut-off)
 */
export function classifyTier(
  userJamb: number | null,
  predictedCutoff: PredictedCutoff,
  isCatchment: boolean,
  isELDS: boolean
): Tier {
  if (!userJamb || predictedCutoff.merit == null) return 'match'

  const effectiveCutoff =
    predictedCutoff.merit -
    (isCatchment ? CATCHMENT_ADJUSTMENT : 0) -
    (isELDS ? ELDS_ADJUSTMENT : 0)

  const diff = userJamb - effectiveCutoff

  if (diff >= 30) return 'safety'
  if (diff >= -10) return 'match'
  return 'reach'
}
