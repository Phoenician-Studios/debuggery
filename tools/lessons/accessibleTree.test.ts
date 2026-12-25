import { describe, expect, it } from 'vitest';
import { describeTree, type AccessibleNode } from './accessibleTree.ts';

/** A page with these parts right inside it, in the form that Chromium gives. */
function tree(...parts: Partial<AccessibleNode>[]): AccessibleNode[] {
  const nodes = parts.map((part, index) => ({ nodeId: `${index + 2}`, ignored: false, ...part }));
  const inside = new Set(nodes.flatMap(({ childIds = [] }) => childIds));
  const childIds = nodes.map(({ nodeId }) => nodeId).filter((id) => !inside.has(id));
  return [{ nodeId: '1', ignored: false, role: { value: 'RootWebArea' }, childIds }, ...nodes];
}

const state = (name: string, value: unknown) => ({ name, value: { value } });

describe('describeTree', () => {
  it('says what each part is and what it is called', () => {
    const nodes = tree(
      { role: { value: 'button' }, name: { value: 'Save' } },
      { role: { value: 'checkbox' }, name: { value: '' } },
      { role: { value: 'StaticText' }, name: { value: ' Send me news ' } },
    );
    expect(describeTree(nodes)).toEqual([
      'button "Save"',
      'checkbox without a name',
      'text "Send me news"',
    ]);
  });

  it('adds the states that a screen reader announces', () => {
    const nodes = tree(
      {
        role: { value: 'checkbox' },
        name: { value: 'News' },
        properties: [state('focusable', true), state('checked', 'true'), state('disabled', true)],
      },
      {
        role: { value: 'button' },
        name: { value: 'Menu' },
        properties: [state('expanded', false)],
      },
    );
    expect(describeTree(nodes)).toEqual([
      'checkbox "News", checked, disabled',
      'button "Menu", collapsed',
    ]);
  });

  it('leaves out words that are the name of what they are in', () => {
    const words = { role: { value: 'StaticText' }, name: { value: 'Tickets' } };
    const nodes = tree(
      { nodeId: 'link', role: { value: 'link' }, name: { value: 'Tickets' }, childIds: ['a'] },
      { nodeId: 'a', ...words },
      { nodeId: 'close', role: { value: 'button' }, name: { value: 'Close' }, childIds: ['b'] },
      { nodeId: 'b', role: { value: 'StaticText' }, name: { value: '×' } },
    );
    expect(describeTree(nodes)).toEqual(['link "Tickets"', 'button "Close"']);
  });

  it('looks inside the parts that say nothing themselves', () => {
    const nodes = tree(
      { nodeId: 'div', role: { value: 'generic' }, childIds: ['form'] },
      { nodeId: 'form', role: { value: 'form' }, name: { value: '' }, childIds: ['p'] },
      { nodeId: 'p', ignored: true, role: { value: 'none' }, childIds: ['text'] },
      { nodeId: 'text', role: { value: 'StaticText' }, name: { value: 'Hello' } },
    );
    expect(describeTree(nodes)).toEqual(['text "Hello"']);
  });

  it('is empty for an empty page', () => {
    expect(describeTree([])).toEqual([]);
  });
});
