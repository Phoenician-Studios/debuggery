import { expect, it } from 'vitest';
import { textInLanguage } from './textInLanguage.ts';

const shared = `> A **loop** repeats its body.

\`\`\`in-language
counting
\`\`\`

## Stopping early

Leave the loop once you've found it.

\`\`\`in-language
stopping
\`\`\`
`;

it('puts each part of a language where the shared text asks for it', () => {
  const python = `## stopping

Use \`break\`.

## counting

\`\`\`python
print(1)
\`\`\`

A \`range\` counts from 0.
`;
  expect(textInLanguage(shared, python)).toBe(`> A **loop** repeats its body.

\`\`\`python
print(1)
\`\`\`

A \`range\` counts from 0.

## Stopping early

Leave the loop once you've found it.

Use \`break\`.
`);
});

it('refuses a language without one of the parts', () => {
  expect(() => textInLanguage(shared, '## counting\n\nText')).toThrow(
    'The part "stopping" is missing',
  );
});

it('refuses a part that the shared text has no place for', () => {
  const misspelled = '## counting\n\nOne\n\n## stopping\n\nTwo\n\n## stoping\n\nThree';
  expect(() => textInLanguage(shared, misspelled)).toThrow('The part "stoping" has no place');
});

it('refuses text in front of the first part, which nobody would see', () => {
  const text = 'Python has two loops.\n\n## counting\n\nOne\n\n## stopping\n\nTwo';
  expect(() => textInLanguage(shared, text)).toThrow('Python has two loops.');
});
