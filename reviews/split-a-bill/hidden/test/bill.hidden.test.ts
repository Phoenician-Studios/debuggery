import assert from 'node:assert/strict';
import { test } from 'node:test';
import { debtsOf, newBill, splitEvenly } from '../src/bill.ts';
import { debtLines } from '../src/billPage.ts';

const everyone = ['Ana', 'Ben', 'Cleo', 'Dov', 'Eve', 'Finn', 'Gus'];
const sum = (cents: number[]) => cents.reduce((total, each) => total + each, 0);

test('the parts add up to the bill, for one person and for seven', () => {
  for (const count of [1, 2, 3, 6, 7]) {
    for (const total of [1, 99, 1000, 12_345]) {
      const parts = splitEvenly(newBill(total, 'Ana', everyone.slice(0, count)));
      const cents = parts.map((part) => part.cents);
      assert.equal(sum(cents), total);
      assert.ok(Math.max(...cents) - Math.min(...cents) <= 1);
    }
  }
});

test('the one who paid carries their own part', () => {
  const bill = newBill(1000, 'Ana', ['Ana', 'Ben', 'Cleo', 'Dov']);
  assert.equal(sum(debtsOf(bill).map(({ cents }) => cents)), 750);
});

test('every amount is shown to the exact cent', () => {
  for (const cents of [1, 29, 57, 100, 435, 1005, 1_000_035]) {
    const digits = String(cents).padStart(3, '0');
    const amount = `$${digits.slice(0, -2)}.${digits.slice(-2)}`;
    const lines = debtLines(newBill(cents * 2, 'Ana', ['Ana', 'Ben']));
    assert.deepEqual(lines, [`Ben owes Ana ${amount}`]);
  }
});
