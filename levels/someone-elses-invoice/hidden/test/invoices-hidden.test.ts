import assert from 'node:assert/strict';
import { test } from 'node:test';
import { showInvoice, type Invoice, type Session } from '../src/invoices.ts';

const bakeryInvoice: Invoice = {
  number: '310',
  accountId: 'bakery',
  orderedBy: 'rosa',
  totalInCents: 9_900,
};
const invoices = [bakeryInvoice];
const rosa: Session = { userId: 'rosa', accountId: 'bakery' };
const theo: Session = { userId: 'theo', accountId: 'bike-shop' };

const open = (session: Session | null, number: string, query = {}) =>
  showInvoice({ session, params: { number }, query }, invoices);

test('customers can still open their own invoice', () => {
  assert.deepEqual(open(rosa, '310'), { status: 200, invoice: bakeryInvoice });
});

test('a colleague who didn’t place the order can open it too', () => {
  const colleague: Session = { userId: 'sam', accountId: 'bakery' };
  assert.deepEqual(open(colleague, '310'), { status: 200, invoice: bakeryInvoice });
});

test('naming the other company in the address changes nothing', () => {
  assert.deepEqual(open(theo, '310', { account: 'bakery' }), { status: 404 });
});

test("an invoice of another company looks the same as one that doesn't exist", () => {
  assert.deepEqual(open(theo, '310'), open(theo, '999'));
  assert.deepEqual(open(theo, '999'), { status: 404 });
});

test('you still have to be signed in', () => {
  assert.deepEqual(open(null, '310'), { status: 401 });
});
