import { describe, expect, it } from 'vitest';
import { calculate } from './calculate';
import { NO_BABY, referenceInput } from './fixtures';
import type { QuantityInput } from './types';

const balls = (babyBalls: number, babyBallWeightG = 200): QuantityInput => ({
  mode: 'balls',
  balls: 12,
  ballWeightG: 250,
  babyBalls,
  babyBallWeightG,
});

describe('baby balls', () => {
  it('12 x 250 g + 2 x 200 g mixes one dough for 3400 g plus 1 % scrap', () => {
    const r = calculate(referenceInput({ oilPct: 1, quantity: balls(2) }));
    const i = r.ingredients;
    expect(Math.abs(i.totalG - 3434)).toBeLessThanOrEqual(2);
    expect(Math.abs(i.scrapG - 34)).toBeLessThanOrEqual(2);
    expect(
      Math.abs(i.flourG + i.waterG + i.saltG + i.oilG + i.freshYeastG - i.totalG),
    ).toBeLessThanOrEqual(1);
    expect(r.balls).toEqual({
      count: 12,
      weightG: 250,
      leftoverG: 0,
      baby: { count: 2, weightG: 200 },
    });
    expect(r.procedure.find((p) => p.id === 'shape')?.steps[0]).toBe(
      "Dividi l'impasto in 12 panetti da circa 250 g e 2 baby da circa 200 g.",
    );
  });

  it('no baby balls gives the same result as before the feature', () => {
    const r = calculate(referenceInput({ oilPct: 1, quantity: balls(0) }));
    // Values from the engine before baby balls existed.
    expect(r.ingredients).toEqual({
      flourG: 1813,
      waterG: 1142,
      saltG: 54,
      oilG: 18.1,
      freshYeastG: 1.8,
      dryYeastG: 0.6,
      yeastNeedsDilution: false,
      totalG: 3029,
      scrapG: 29,
    });
    expect(r.procedure.find((p) => p.id === 'shape')?.steps[0]).toBe(
      "Dividi l'impasto in 12 panetti da circa 250 g.",
    );
  });

  it('a tray product ignores baby balls, even out of range', () => {
    const tray = (q: QuantityInput) =>
      calculate(referenceInput({ pizzaId: 'genovese', hydrationPct: 70, oilPct: 2, quantity: q }));
    const q = { mode: 'balls', balls: 2, ballWeightG: 500 } as const;
    const plain = tray({ ...q, ...NO_BABY });
    const withBaby = tray({ ...q, babyBalls: 99, babyBallWeightG: 5 });
    expect(withBaby.ingredients).toEqual(plain.ingredients);
    expect(withBaby.balls.baby.count).toBe(0);
    expect(withBaby.issues.map((x) => x.code)).not.toContain('baby-out-of-range');
  });

  it('rejects an out-of-range baby count or weight', () => {
    const codes = (q: QuantityInput) =>
      calculate(referenceInput({ quantity: q })).issues.map((x) => x.code);
    expect(codes(balls(21))).toContain('baby-out-of-range');
    expect(codes(balls(1.5))).toContain('baby-out-of-range');
    expect(codes(balls(2, 250))).toContain('baby-out-of-range');
    expect(codes(balls(2))).not.toContain('baby-out-of-range');
  });
});
