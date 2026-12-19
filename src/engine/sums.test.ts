import { describe, expect, it } from 'vitest';
import { PRODUCT_IDS, PROFILES } from '../data/profiles';
import { calculate } from './calculate';
import { NO_BABY, referenceInput } from './fixtures';
import type { CalcInput, QuantityInput } from './types';
import type { ProductId } from '../data/profiles';

/** Ingredient sum with the yeast the user actually weighs. */
function sums(input: CalcInput) {
  const r = calculate(input);
  const i = r.ingredients;
  const base = i.flourG + i.waterG + i.saltG + i.oilG;
  const { balls: b } = r;
  const target = b.count * b.weightG + b.baby.count * b.baby.weightG + b.leftoverG + i.scrapG;
  return {
    r,
    target,
    fresh: base + i.freshYeastG - target,
    dry: base + i.dryYeastG - target,
  };
}

const forProduct = (id: ProductId, quantity: QuantityInput, oilPct: number): CalcInput =>
  referenceInput({
    pizzaId: id,
    hydrationPct: PROFILES[id].hydrationPct.default,
    oilPct,
    quantity,
  });

const QUANTITIES: QuantityInput[] = [
  { mode: 'balls', balls: 12, ballWeightG: 250, ...NO_BABY },
  { mode: 'balls', balls: 1, ballWeightG: 600, ...NO_BABY },
  { mode: 'balls', balls: 7, ballWeightG: 283, ...NO_BABY },
  { mode: 'flour', flourKg: 1, ballWeightG: 280, split: 'keep-weight' },
  { mode: 'flour', flourKg: 1.75, ballWeightG: 250, split: 'keep-weight' },
  { mode: 'flour', flourKg: 1, ballWeightG: 280, split: 'equal' },
  { mode: 'flour', flourKg: 1.75, ballWeightG: 250, split: 'equal' },
];

describe('ingredient sums match the pieces', () => {
  it('the real case: classica, 12 x 250 g, 1 % oil, is 3000 g + 30 g of scrap', () => {
    const s = sums(forProduct('classica', { mode: 'balls', balls: 12, ballWeightG: 250, ...NO_BABY }, 1));
    // 3000 g of balls plus 1 % for the handling loss.
    expect(Math.abs(s.r.ingredients.scrapG - 30)).toBeLessThanOrEqual(2);
    expect(Math.abs(s.fresh)).toBeLessThanOrEqual(2);
  });

  for (const id of PRODUCT_IDS) {
    for (const oilPct of [0, PROFILES[id].oil.maxPct]) {
      for (const q of QUANTITIES) {
        const label = `${id} oil ${oilPct}% ${q.mode}${q.mode === 'flour' ? ` ${q.split}` : ''} ${JSON.stringify(q)}`;
        it(label, () => {
          const s = sums(forProduct(id, q, oilPct));
          // Rounding only: each ingredient to 1 g (oil and yeast to 0.1 g), and the flour itself.
          // The split mode also rounds one piece to the gram: up to 0.5 g per piece.
          const bound = 3 + (q.mode === 'flour' && q.split === 'equal' ? s.r.balls.count / 2 : 0);
          expect(Math.abs(s.fresh)).toBeLessThanOrEqual(bound);
          // Dry yeast weighs a third of the fresh: the dough is that much lighter, not more.
          const yeast = s.r.ingredients;
          expect(s.dry).toBeCloseTo(s.fresh - (yeast.freshYeastG - yeast.dryYeastG), 6);
        });
      }
    }
  }
});
