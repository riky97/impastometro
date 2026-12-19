import type { QuantityInput } from './types';
import { SCRAP_PCT } from '../data/quantity';
import { dryYeastG, freshYeastG, needsDilution } from './yeast';

export interface Ingredients {
  flourG: number;
  waterG: number;
  saltG: number;
  oilG: number;
  freshYeastG: number;
  dryYeastG: number;
  yeastNeedsDilution: boolean;
  totalG: number;
  /** Dough made beyond the pieces to cover handling loss (ball mode only), included in totalG. */
  scrapG: number;
}

export interface BallSplit {
  count: number;
  weightG: number;
  /** Dough left over after the balls (keep-weight split only). */
  leftoverG: number;
  /** The second, smaller group of balls (ball mode only; count 0 otherwise). */
  baby: { count: number; weightG: number };
}

export interface Percentages {
  hydrationPct: number;
  saltPct: number;
  oilPct: number;
  yeastPct: number;
}

const round1 = (n: number): number => Math.round(n * 10) / 10;

const piecesG = (q: Extract<QuantityInput, { mode: 'balls' }>): number =>
  q.balls * q.ballWeightG + q.babyBalls * q.babyBallWeightG;

export function computeIngredients(quantity: QuantityInput, pct: Percentages): Ingredients {
  const doughRatio = 1 + (pct.hydrationPct + pct.saltPct + pct.oilPct + pct.yeastPct) / 100;
  const flourG =
    quantity.mode === 'flour'
      ? Math.round(quantity.flourKg * 1000)
      : Math.round((piecesG(quantity) * (1 + SCRAP_PCT / 100)) / doughRatio);

  const waterG = Math.round((flourG * pct.hydrationPct) / 100);
  const saltG = Math.round((flourG * pct.saltPct) / 100);
  const oilG = round1((flourG * pct.oilPct) / 100);
  const fresh = freshYeastG(flourG, pct.yeastPct);
  const totalG = Math.round(flourG + waterG + saltG + oilG + fresh);
  return {
    flourG,
    waterG,
    saltG,
    oilG,
    freshYeastG: fresh,
    dryYeastG: dryYeastG(fresh),
    yeastNeedsDilution: needsDilution(fresh),
    totalG,
    scrapG: quantity.mode === 'balls' ? totalG - piecesG(quantity) : 0,
  };
}

export function splitBalls(quantity: QuantityInput, totalG: number): BallSplit {
  if (quantity.mode === 'balls') {
    return {
      count: quantity.balls,
      weightG: quantity.ballWeightG,
      leftoverG: 0,
      baby: { count: quantity.babyBalls, weightG: quantity.babyBallWeightG },
    };
  }
  const baby = { count: 0, weightG: 0 };
  if (quantity.split === 'keep-weight') {
    const count = Math.floor(totalG / quantity.ballWeightG);
    return {
      count,
      weightG: quantity.ballWeightG,
      leftoverG: Math.round(totalG - count * quantity.ballWeightG),
      baby,
    };
  }
  const count = Math.max(1, Math.round(totalG / quantity.ballWeightG));
  return { count, weightG: Math.round(totalG / count), leftoverG: 0, baby };
}
