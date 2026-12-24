import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { RepairDesk, type Repair } from '../src/RepairDesk.tsx';

afterEach(cleanup);

const bell: Repair = { id: 'r-41', bike: 'Green racer', work: 'New bell', price: 0 };
const brakes: Repair = { id: 'r-42', bike: 'Old cargo bike', work: 'Brake pads', price: 0 };

const priceBox = () => screen.getByLabelText<HTMLInputElement>('Price in dollars');
const typePrice = (value: string) => fireEvent.change(priceBox(), { target: { value } });
const open = (bike: string) => fireEvent.click(screen.getByRole('button', { name: bike }));

test('a price that was typed but not saved stays off the next repair', () => {
  render(<RepairDesk repairs={[bell, brakes]} savePrice={() => {}} />);
  typePrice('12');
  open('Old cargo bike');
  assert.equal(priceBox().value, '0');
});

test('a price can still be typed and saved', () => {
  const saved: [string, number][] = [];
  render(
    <RepairDesk
      repairs={[bell, brakes]}
      savePrice={(repairId, price) => saved.push([repairId, price])}
    />,
  );
  open('Old cargo bike');
  typePrice('38');
  fireEvent.click(screen.getByRole('button', { name: 'Save price' }));
  assert.deepEqual(saved, [['r-42', 38]]);
});

test('typing survives a refresh of the list', () => {
  const { rerender } = render(<RepairDesk repairs={[bell, brakes]} savePrice={() => {}} />);
  typePrice('12');
  rerender(<RepairDesk repairs={[{ ...bell }, { ...brakes }]} savePrice={() => {}} />);
  assert.equal(priceBox().value, '12');
});
