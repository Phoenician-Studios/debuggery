import { readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { incidentRecordingSchema } from '../../web/src/catalog/incidentRecording.ts';
import type { ColoredLine } from '../../web/src/code/coloredLine.ts';
import { withColors } from './withColors.ts';

const recordingsDir = new URL('../../web/src/incidents/recordings/', import.meta.url);
const recordingFiles = readdirSync(recordingsDir).filter((name) => name.endsWith('.json'));

/** Straight from the file, because importing one would color it already. */
function coloredIncident(fileName: string) {
  const json = readFileSync(new URL(fileName, recordingsDir), 'utf8');
  return withColors(incidentRecordingSchema.parse(JSON.parse(json)));
}

const textOf = (lines: readonly ColoredLine[] | undefined) =>
  lines?.map((line) => line.map(([text]) => text).join(''));

/** What the piece of code with exactly this text is colored as, everywhere it appears. */
const colorsOf = (code: string, lines: readonly ColoredLine[] = []) => [
  ...new Set(
    lines.flatMap((line) => line.filter(([text]) => text === code).map(([, color]) => color)),
  ),
];

it.each(recordingFiles)('colors %s without changing its code', (fileName) => {
  const { files, fixes } = coloredIncident(fileName);
  for (const { lines, colored } of files) expect(textOf(colored)).toEqual(lines);
  for (const { snippet, colored } of fixes) expect(textOf(colored)).toEqual(snippet.split('\n'));
});

it('colors a Java incident as Java', () => {
  const { files, fixes } = coloredIncident('empty-gift-card.json');
  const seatPlan = files.find(({ path }) => path.endsWith('SeatPlan.java'));
  expect(colorsOf('int', seatPlan?.colored)).toEqual(['syntax-type']);
  const onTheSeats = fixes.find(({ id }) => id === 'transaction-on-the-seats');
  expect(colorsOf('int', onTheSeats?.colored)).toEqual(['syntax-type']);
});

it('colors JavaScript, and leaves a settings file as it is', () => {
  const { files } = coloredIncident('members-only-pool.json');
  const settings = files.find(({ path }) => path === 'settings/live.env');
  expect(settings?.colored).toEqual(settings?.lines.map((line) => [[line, '']]));
  const code = files.find(({ path }) => path === 'src/settings.js');
  expect(colorsOf('export', code?.colored)).toEqual(['syntax-keyword']);
});
