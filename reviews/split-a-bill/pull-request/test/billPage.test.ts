import assert from 'node:assert/strict';
import { test } from 'node:test';
import { newBill } from '../src/bill.ts';
import { debtLines } from '../src/billPage.ts';

test('says who owes what', () => {
  assert.deepEqual(debtLines(newBill(1251, 'Ana', ['Ana', 'Ben', 'Cleo'])), [
    'Ben owes Ana $4.17',
    'Cleo owes Ana $4.17',
  ]);
});

test('shows both digits of the cents', () => {
  assert.deepEqual(debtLines(newBill(900, 'Ana', ['Ana', 'Ben'])), ['Ben owes Ana $4.50']);
});

test('says so when nobody owes anything', () => {
  assert.deepEqual(debtLines(newBill(1250, 'Ana', ['Ana'])), ['Nobody owes anything']);
});
