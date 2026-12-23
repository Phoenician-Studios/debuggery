import type { ColoredLine } from '../code/coloredLine.ts';

interface SampleBug {
  report: string;
  file: string;
  before: ColoredLine;
  probe: { label: string; value: string };
  fault: ColoredLine;
  after: ColoredLine;
  fix: { summary: string; line: ColoredLine };
}

const keyword = 'syntax-keyword';
const punctuation = 'syntax-punctuation';

/** A tiny bug to explain the game with. It isn't a Level, so it doesn't give one away. */
export const sampleBug: SampleBug = {
  report: 'The tenth stamp should earn a free coffee. Customers only get it on the eleventh.',
  file: 'loyaltyCard.js',
  before: [
    ['function', keyword],
    [' ', ''],
    ['earnsCoffee', 'syntax-function'],
    ['(', punctuation],
    ['stamps', ''],
    [') {', punctuation],
  ],
  probe: { label: 'stamps on the card', value: '10' },
  fault: comparison('>'),
  after: [['}', punctuation]],
  fix: { summary: 'Count the tenth stamp too.', line: comparison('>=', '') },
};

function comparison(operator: '>' | '>=', indent = '  '): ColoredLine {
  return [
    [indent, ''],
    ['return', keyword],
    [' stamps ', ''],
    [operator, punctuation],
    [' ', ''],
    ['10', 'syntax-value'],
    [';', punctuation],
  ];
}
