// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';
import { createDefaultState } from './state/defaults';
import { wizardStore } from './state/store';

const NOW = new Date(2026, 10, 14, 16, 0).getTime();

/** The real case of the feature: classica, 12 x 250 g, on the quantity step. */
const onQuantityStep = (patch: Partial<ReturnType<typeof createDefaultState>> = {}) =>
  wizardStore.setState(() => ({
    ...createDefaultState(NOW),
    wMin: 360,
    wMax: 380,
    hydrationPct: 63,
    oilPct: 1,
    flourTempC: 23,
    ambientTempC: 23,
    startLocal: '2026-11-14T16:00',
    bakeLocal: '2026-11-15T19:30',
    balls: 12,
    ballWeightG: 250,
    confirmed: [true, true, false, false],
    step: 3,
    ...patch,
  }));

beforeEach(() => onQuantityStep());
afterEach(cleanup);

const babySection = () => screen.queryByRole('group', { name: 'Pizze baby' });

describe('pizze baby', () => {
  it('shows only for pizza in the ball mode, with the weight only once there is one', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(babySection()).toBeInTheDocument();
    expect(screen.queryByLabelText('Peso pizza baby')).not.toBeInTheDocument();

    await user.click(screen.getByRole('radio', { name: 'Kg di farina' }));
    expect(babySection()).not.toBeInTheDocument();
  });

  it('is not offered for focaccia', () => {
    onQuantityStep({
      pizzaId: 'genovese',
      hydrationPct: null,
      oilPct: 5,
      balls: 1,
      ballWeightG: null,
    });
    render(<App />);
    expect(screen.getByRole('spinbutton', { name: 'Numero di teglie' })).toBeInTheDocument();
    expect(babySection()).not.toBeInTheDocument();
  });

  it('adds 2 baby of 200 g to 12 x 250 g in the total', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Più pizze baby' }));
    await user.click(screen.getByRole('button', { name: 'Più pizze baby' }));
    fireEvent.change(screen.getByLabelText('Peso pizza baby'), { target: { value: '200' } });

    expect(wizardStore.getState()).toMatchObject({ babyBalls: 2, babyBallWeightG: 200 });
    expect(screen.getByText(/Impasto totale:/)).toHaveTextContent(
      'Impasto totale: 3435 g = 12 panetti da 250 g + 2 baby da 200 g + 35 g di margine per lo scarto.',
    );
  });

  it('flags an out-of-range count', async () => {
    const user = userEvent.setup();
    render(<App />);
    const count = screen.getByRole('spinbutton', { name: 'Numero di pizze baby' });
    await user.clear(count);
    await user.type(count, '25');
    expect(
      screen.getByText('Le pizze baby devono essere tra 0 e 20, da 100 a 220 g.'),
    ).toBeInTheDocument();
    expect(count).toHaveAttribute('aria-invalid', 'true');
  });
});
