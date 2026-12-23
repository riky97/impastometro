// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryStorage } from './state/memory-storage';

const confirmButton = () => screen.getByRole('button', { name: /^Conferma/ });

/** Two saved recipes, landing on the dashboard. */
async function dashboardWithTwoRecipes() {
  vi.resetModules();
  const { App } = await import('./App');
  const { startPersistence } = await import('./state/session');
  startPersistence(new MemoryStorage());
  render(<App />);
  const user = userEvent.setup();
  for (let i = 0; i < 2; i++) {
    await user.click(screen.getByRole('button', { name: 'Nuovo impasto' }));
    for (let step = 1; step <= 4; step++) await user.click(confirmButton());
    await user.click(screen.getByRole('button', { name: 'Salva ricetta' }));
    await user.click(screen.getByRole('button', { name: 'Ricette' }));
  }
  return user;
}

/** The sliding layer of the n-th card. */
const row = (n: number): HTMLElement => {
  const heading = screen.getAllByRole('heading', { level: 3 }).at(n);
  const layer = heading?.closest<HTMLElement>('.touch-pan-y');
  if (!layer) throw new Error(`no card ${n}`);
  return layer;
};

/** Drag from x=200 by `dx`, ending the touch. */
function swipe(el: HTMLElement, dx: number) {
  fireEvent.touchStart(el, { touches: [{ clientX: 200, clientY: 50 }] });
  fireEvent.touchMove(el, { touches: [{ clientX: 200 + dx, clientY: 52 }] });
  fireEvent.touchEnd(el);
}

const revealed = () => screen.queryAllByRole('button', { name: /^Elimina: / });

beforeEach(() => vi.useRealTimers());
afterEach(cleanup);

describe('swipe left to delete', () => {
  it('reveals the action past the threshold and snaps back on a short drag', async () => {
    await dashboardWithTwoRecipes();
    swipe(row(0), -20);
    expect(revealed()).toHaveLength(0);
    swipe(row(0), -80);
    expect(revealed()).toHaveLength(1);
    expect(row(0).style.transform).toBe('translateX(-96px)');
  });

  it('ignores a mostly vertical drag', async () => {
    await dashboardWithTwoRecipes();
    fireEvent.touchStart(row(0), { touches: [{ clientX: 200, clientY: 50 }] });
    fireEvent.touchMove(row(0), { touches: [{ clientX: 150, clientY: 150 }] });
    fireEvent.touchEnd(row(0));
    expect(revealed()).toHaveLength(0);
  });

  it('asks for confirmation through the existing delete flow', async () => {
    const user = await dashboardWithTwoRecipes();
    swipe(row(0), -80);
    await user.click(screen.getByRole('button', { name: /^Elimina: / }));
    const dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Elimina' }));
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(1);
  });

  it('keeps one row open at a time and closes it on a touch elsewhere', async () => {
    await dashboardWithTwoRecipes();
    swipe(row(0), -80);
    swipe(row(1), -80);
    expect(row(0).style.transform).toBe('translateX(0px)');
    expect(row(1).style.transform).toBe('translateX(-96px)');
    fireEvent.touchStart(screen.getByRole('heading', { name: 'Le tue ricette' }), {
      touches: [{ clientX: 10, clientY: 10 }],
    });
    expect(row(1).style.transform).toBe('translateX(0px)');
  });

  it('does not react to a mouse drag', async () => {
    await dashboardWithTwoRecipes();
    fireEvent.mouseDown(row(0), { clientX: 200 });
    fireEvent.mouseMove(row(0), { clientX: 100 });
    fireEvent.mouseUp(row(0));
    expect(revealed()).toHaveLength(0);
  });
});
