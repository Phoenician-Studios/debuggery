import assert from 'node:assert/strict';
import { test } from 'node:test';
import { debtsOf, newBill, splitEvenly } from '../src/bill.ts';

test('refuses a bill that makes no sense', () => {
  assert.throws(() => newBill(0, 'Ana', ['Ana']), /more than nothing/);
  assert.throws(() => newBill(12.5, 'Ana', ['Ana']), /whole number/);
  assert.throws(() => newBill(1250, 'Ana', ['Ana', 'Ben', 'Ben']), /twice/);
  assert.throws(() => newBill(1250, 'Ana', ['Ben']), /has to be on the bill/);
  assert.throws(() => newBill(1250, 'Ana', []), /has to be on the bill/);
});

test('gives a leftover cent to the first one on the list', () => {
  const shares = splitEvenly(newBill(1000, 'Ana', ['Ana', 'Ben', 'Cleo']));
  assert.deepEqual(shares, [
    { name: 'Ana', cents: 334 },
    { name: 'Ben', cents: 333 },
    { name: 'Cleo', cents: 333 },
  ]);
});

test('splits a bill with nothing left over', () => {
  const shares = splitEvenly(newBill(900, 'Ana', ['Ana', 'Ben', 'Cleo']));
  assert.deepEqual(
    shares.map(({ cents }) => cents),
    [300, 300, 300],
  );
});

test('gives two leftover cents to two people', () => {
  const shares = splitEvenly(newBill(1001, 'Ana', ['Ana', 'Ben', 'Cleo']));
  assert.deepEqual(
    shares.map(({ cents }) => cents),
    [334, 334, 333],
  );
});

test('leaves out the one who paid', () => {
  const debts = debtsOf(newBill(1000, 'Ben', ['Ana', 'Ben', 'Cleo']));
  assert.deepEqual(debts, [
    { name: 'Ana', cents: 334 },
    { name: 'Cleo', cents: 333 },
  ]);
});

test('leaves out anyone whose part is nothing', () => {
  const debts = debtsOf(newBill(2, 'Ana', ['Ana', 'Ben', 'Cleo']));
  assert.deepEqual(debts, [{ name: 'Ben', cents: 1 }]);
});
