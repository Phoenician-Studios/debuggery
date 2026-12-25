import { describe, expect, it } from 'vitest';
import { brokenRulesOfReact } from './checkers/rulesOfReact.ts';

const component = (body: string) =>
  `import { useEffect, useState } from 'react';
export function Seats({ course }: { course: string }) {
  const [seats, setSeats] = useState(1);
  ${body}
  return <button onClick={() => setSeats(seats + 1)}>{seats}</button>;
}`;

describe('brokenRulesOfReact', () => {
  it('has nothing against a component that keeps to them', async () => {
    const code = component('useEffect(() => console.log(course), [course]);');
    expect(await brokenRulesOfReact('Seats.tsx', code)).toEqual([]);
  });

  it.each([
    ['a missing dependency', 'useEffect(() => console.log(course), []);', 'exhaustive-deps'],
    ['a hook in a condition', 'if (course) useEffect(() => {});', 'rules-of-hooks'],
    ['an effect that sets state', 'useEffect(() => setSeats(1), []);', 'set-state-in-effect'],
  ])('finds %s', async (_name, body, rule) => {
    expect(await brokenRulesOfReact('Seats.tsx', component(body))).toEqual([
      expect.stringMatching(new RegExp(`^Seats\\.tsx:4 react-hooks/${rule}: `)),
    ]);
  });
});
