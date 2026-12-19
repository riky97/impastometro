export const QUANTITY_LIMITS = {
  flourKg: { min: 0.25, max: 10 },
  ballG: { min: 220, max: 330, default: 280 },
  balls: { min: 1, max: 60, default: 6 },
  /** Smaller pizzas (e.g. for children) mixed in the same dough; ball products only. */
  babyBalls: { min: 0, max: 20, default: 0 },
  babyBallG: { min: 100, max: 220, default: 180 },
} as const;

/**
 * Extra dough, % of the pieces' weight, made in the ball mode to cover what stays on the bowl,
 * hook, bench and scraper. Tune between 1 and 3. ASSUMPTION: 1 % from one real batch (12 x 250 g,
 * last ball 30 g short).
 */
export const SCRAP_PCT = 1;
