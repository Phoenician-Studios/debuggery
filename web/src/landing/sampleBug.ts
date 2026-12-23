import type { ColoredLine } from '../code/coloredLine.ts';

const keyword = 'syntax-keyword';
const functionName = 'syntax-function';
const punctuation = 'syntax-punctuation';
const value = 'syntax-value';

const colored: ColoredLine[] = [
  [
    ['function', keyword],
    [' ', ''],
    ['addStamp', functionName],
    ['(', punctuation],
    ['card', ''],
    [') {', punctuation],
  ],
  [
    ['  ', ''],
    ['const', keyword],
    [' stamps ', ''],
    ['=', punctuation],
    [' card', ''],
    ['.', punctuation],
    ['stamps ', ''],
    ['+', punctuation],
    [' ', ''],
    ['1', value],
    [';', punctuation],
  ],
  comparison('>', '10'),
  [
    ['  ', ''],
    ['return', keyword],
    [' ', ''],
    ['{', punctuation],
    [' stamps', ''],
    [',', punctuation],
    [' isFree ', ''],
    ['};', punctuation],
  ],
  [['}', punctuation]],
];

/**
 * A tiny bug to try on the home page. It isn't a Level, so it doesn't give one away. Its test runs
 * the code, because the page says that what it shows really happened.
 */
export const sampleBug = {
  report: 'The tenth stamp should earn a free coffee. Customers only get it on the eleventh.',
  file: { path: 'loyaltyCard.js', lines: colored.map(textOf), colored },
  fault: { file: 'loyaltyCard.js', line: 3 },
  /** What the code worked out when a card with nine stamps got its tenth. */
  tenthStamp: { stamps: 10, isFree: false },
  /** Why each of the other lines is fine, by its number. */
  innocent: {
    1: 'That line only names the function.',
    2: 'That line is fine. Every coffee adds one stamp.',
    4: 'That line is fine. It hands back what the lines above worked out.',
    5: 'That’s only the closing bracket.',
  } as Readonly<Record<number, string>>,
  /** Ways to write the faulty line, and what happened when each was run. */
  fixes: [
    { line: comparison('===', '10', ''), failure: 'The eleventh coffee isn’t free.' },
    { line: comparison('>', '11', ''), failure: 'The tenth coffee isn’t free.' },
    { line: comparison('>=', '10', ''), failure: null },
  ],
};

export function textOf(line: ColoredLine): string {
  return line.map(([text]) => text).join('');
}

function comparison(operator: string, right: string, indent = '  '): ColoredLine {
  return [
    [indent, ''],
    ['const', keyword],
    [' isFree ', ''],
    ['=', punctuation],
    [' stamps ', ''],
    [operator, punctuation],
    [' ', ''],
    [right, value],
    [';', punctuation],
  ];
}
