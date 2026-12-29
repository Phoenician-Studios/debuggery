import assert from 'node:assert/strict';
import { test } from 'node:test';
import { showInvoice, type Invoice } from '../src/invoices.ts';

const invoices: Invoice[] = [
  { number: '2040', accountId: 'bakery', orderedBy: 'rosa', totalInCents: 48_000 },
  { number: '2041', accountId: 'bike-shop', orderedBy: 'theo', totalInCents: 12_500 },
];

test("changing the number in the link doesn't open another company's invoice", () => {
  const response = showInvoice(
    {
      session: { userId: 'theo', accountId: 'bike-shop' },
      params: { number: '2040' },
      query: {},
    },
    invoices,
  );

  assert.notEqual(response.status, 200);
});
