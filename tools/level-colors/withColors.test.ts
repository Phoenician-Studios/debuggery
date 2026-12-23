import { expect, it } from 'vitest';
import { recordings } from '../../web/src/test/recordings.ts';
import { withColors } from './withColors.ts';

const textOf = (lines: readonly (readonly [string, string][])[] | undefined) =>
  lines?.map((line) => line.map(([text]) => text).join(''));

it.each(recordings.map((recording) => [recording.id, recording] as const))(
  'colors %s without changing its code',
  (_, recording) => {
    const { files, fixes } = withColors(recording);
    for (const { lines, colored } of files) expect(textOf(colored)).toEqual(lines);
    for (const { snippet, colored } of fixes) expect(textOf(colored)).toEqual(snippet.split('\n'));
  },
);

it('gives the line with the bug the colors it would have in any other place', () => {
  for (const recording of recordings) {
    const elsewhere = { ...recording, fault: { ...recording.fault, line: 1 } };
    expect(withColors(elsewhere).files).toEqual(withColors(recording).files);
  }
});
