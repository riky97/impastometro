import { QUANTITY_LIMITS } from '../data/quantity';
import { MinusIcon, PlusIcon } from './icons';
import { NumberField } from './NumberField';
import { RangeField } from './RangeField';
import { btnSecondary } from './ui';

const stepperButton = `${btnSecondary} size-12 shrink-0 px-0`;

interface Props {
  count: number;
  weightG: number;
  onCount: (count: number) => void;
  onWeight: (weightG: number) => void;
  error?: string;
}

/** A second, smaller group of balls (e.g. for children) mixed in the same dough. */
export function BabyBallsField({ count, weightG, onCount, onWeight, error }: Props) {
  const { babyBalls: n, babyBallG: g } = QUANTITY_LIMITS;
  return (
    <fieldset className="space-y-5">
      <legend className="mb-3 text-sm font-semibold text-ink">Pizze baby</legend>
      <NumberField
        id="baby-balls"
        label="Numero di pizze baby"
        value={count}
        step={1}
        onChange={(v) => onCount(Math.round(v))}
        error={error}
        hint="Lascia 0 se non servono."
        startSlot={
          <button
            type="button"
            aria-label="Meno pizze baby"
            className={stepperButton}
            onClick={() => onCount(Math.max(n.min, count - 1))}
          >
            <MinusIcon className="size-5" />
          </button>
        }
        endSlot={
          <button
            type="button"
            aria-label="Più pizze baby"
            className={stepperButton}
            onClick={() => onCount(Math.min(n.max, count + 1))}
          >
            <PlusIcon className="size-5" />
          </button>
        }
      />
      {count > 0 && (
        <RangeField
          id="baby-ball-weight"
          label="Peso pizza baby"
          value={weightG}
          min={g.min}
          max={g.max}
          step={5}
          unit=" g"
          onChange={onWeight}
        />
      )}
    </fieldset>
  );
}
