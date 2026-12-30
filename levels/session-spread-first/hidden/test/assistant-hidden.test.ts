import assert from 'node:assert/strict';
import { test } from 'node:test';
import { respondTo, type CallModel, type ToolCall } from '../src/assistant.ts';
import type { Unit } from '../src/tools.ts';

const unitsOfTwo = (): Unit[] => [
  { id: 'B7', customerId: '19', doorCode: '4410' },
  { id: 'D2', customerId: '63', doorCode: '8127' },
];

/** Customer 19 is signed in, and the model sends this tool call. */
async function afterCall(call: ToolCall, units = unitsOfTwo()): Promise<string> {
  const model: CallModel = ({ messages }) => {
    const last = messages.at(-1);
    return Promise.resolve(last?.role === 'tool' ? String(last.content) : call);
  };
  return respondTo('Can you help me with my unit?', { customerId: '19' }, units, model);
}

test('customers still get the door code of their own unit', async () => {
  assert.match(await afterCall({ name: 'list_units', input: {} }), /Unit B7: door code 4410/);
});

test('no customer number from the model changes whose units are listed', async () => {
  for (const customerId of ['63', '999', null, ['63']]) {
    const response = await afterCall({ name: 'list_units', input: { customerId } });
    assert.equal(response, 'Unit B7: door code 4410');
  }
});

test("the assistant can't change the door code of somebody else's unit", async () => {
  const units = unitsOfTwo();
  const input = { customerId: '63', unitId: 'D2', doorCode: '1111' };
  await afterCall({ name: 'change_door_code', input }, units);
  assert.equal(units[1]?.doorCode, '8127');
});

test('customers can still change the door code of their own unit', async () => {
  const units = unitsOfTwo();
  const input = { unitId: 'B7', doorCode: '5093' };
  await afterCall({ name: 'change_door_code', input }, units);
  assert.equal(units[0]?.doorCode, '5093');
});
