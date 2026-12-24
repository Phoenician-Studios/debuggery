import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { RepairDesk, type Repair } from '../src/RepairDesk.tsx';

afterEach(cleanup);

const gearbox: Repair = { id: 'r-31', bike: 'Red tandem', work: 'New gearbox', price: 140 };
const flatTire: Repair = { id: 'r-32', bike: 'Blue city bike', work: 'Flat tire', price: 15 };

test('saves the price of the repair that is open', () => {
  const saved: [string, number][] = [];
  render(
    <RepairDesk
      repairs={[gearbox, flatTire]}
      savePrice={(repairId, price) => saved.push([repairId, price])}
    />,
  );

  fireEvent.click(screen.getByRole('button', { name: 'Blue city bike' }));
  fireEvent.click(screen.getByRole('button', { name: 'Save price' }));

  assert.deepEqual(saved, [['r-32', 15]]);
});
