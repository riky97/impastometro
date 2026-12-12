import { useState } from 'react';
import { DateTimeField } from '../components/DateTimeField';
import { btnPrimary, btnSecondary, cardClass, errorClass } from '../components/ui';
import { calculate } from '../engine/calculate';
import type { WizardState } from '../state/schema';
import { toCalcInput } from '../state/selectors';
import { messageFor } from './issues';

interface Props {
  /** The recipe as shown: its saved inputs with the dates it was saved with. */
  state: WizardState;
  onSave: (startLocal: string, bakeLocal: string) => void;
  onCancel: () => void;
}

/** Only the two times of a saved recipe; the engine checks them as on the wizard's time step. */
export function RecipeTimesForm({ state, onSave, onCancel }: Props) {
  const [startLocal, setStart] = useState(state.startLocal);
  const [bakeLocal, setBake] = useState(state.bakeLocal);
  const issues = calculate(toCalcInput({ ...state, startLocal, bakeLocal })).issues.filter(
    (i) => i.field === 'time',
  );
  const timeError = messageFor(issues, [
    'invalid-date',
    'bake-before-start',
    'total-too-short',
    'fridge-too-long',
    'fridge-infeasible',
  ]);

  return (
    <form
      className={`${cardClass} space-y-5`}
      aria-label="Modifica orari"
      onSubmit={(e) => {
        e.preventDefault();
        if (issues.length === 0) onSave(startLocal, bakeLocal);
      }}
    >
      <DateTimeField
        id="recipe-start"
        label="Inizio impasto"
        value={startLocal}
        onChange={setStart}
      />
      <div>
        <DateTimeField
          id="recipe-bake"
          label="Ora di cottura"
          value={bakeLocal}
          onChange={setBake}
          invalid={!!timeError}
          describedBy={timeError ? 'recipe-time-error' : undefined}
        />
        {timeError && (
          <p id="recipe-time-error" role="alert" className={errorClass}>
            {timeError}
          </p>
        )}
      </div>
      <div className="flex gap-2">
        <button
          type="submit"
          className={`${btnPrimary} min-h-12 flex-1 px-4`}
          disabled={issues.length > 0}
        >
          Salva orari
        </button>
        <button type="button" className={`${btnSecondary} min-h-12 flex-1`} onClick={onCancel}>
          Annulla
        </button>
      </div>
    </form>
  );
}
