import { expect, it } from 'vitest';
import { inMemoryStore } from '../bug-hunt/progress.ts';
import {
  emptyCaseFile,
  hasStarted,
  loadCaseFile,
  saveCaseFile,
  startedIncidentIds,
  type CaseFile,
} from './caseFile.ts';
import { loadIncident } from './loadIncident.ts';
import type { IncidentRecording } from './recording.ts';

const incident = await loadIncident('charged-twice');
const other = await loadIncident('missing-boxes');
const caseFile: CaseFile = {
  actions: [
    { type: 'open-hint' },
    { type: 'toggle-pin', pin: { id: 'deploy 413', source: 'Deploy 413', text: 'Wait less' } },
    { type: 'accuse-line', line: { file: 'src/config.ts', line: 3 } },
    { type: 'choose-fix', fixId: 'restore-timeout' },
    { type: 'choose-prevention', preventionId: 'lost-answer-test' },
  ],
  notes: 'Two charges, two keys.',
};

it('gives back what was saved, each incident on its own', () => {
  const store = inMemoryStore();
  saveCaseFile(store, incident, caseFile);
  saveCaseFile(store, other, { actions: [], notes: 'Vans?' });
  expect(loadCaseFile(store, incident)).toEqual(caseFile);
  expect(loadCaseFile(store, other).notes).toBe('Vans?');
});

it('starts fresh when the incident has changed since', () => {
  const store = inMemoryStore();
  saveCaseFile(store, incident, caseFile);
  expect(loadCaseFile(store, { ...incident, hints: ['A new hint.'] })).toEqual(emptyCaseFile);
});

it('carries on when only the colors of the code have changed', () => {
  const store = inMemoryStore();
  saveCaseFile(store, incident, caseFile);
  const recolored: IncidentRecording = {
    ...incident,
    files: incident.files.map((file) => ({ ...file, colored: [[['let', 'syntax-keyword']]] })),
    fixes: incident.fixes.map((fix) => ({ ...fix, colored: undefined })),
  };
  expect(loadCaseFile(store, recolored)).toEqual(caseFile);
});

// Goes with the table it's about. If the words of missing-boxes change first, use another incident.
it('opens an investigation that was saved when the colors still counted', () => {
  const store = inMemoryStore();
  const saved = { 'missing-boxes': { fingerprint: 2785191824, actions: [], notes: 'Vans?' } };
  store.setItem('debuggery.incidents.investigations', JSON.stringify(saved));
  expect(loadCaseFile(store, other).notes).toBe('Vans?');
  expect(loadCaseFile(store, { ...other, hints: ['A new hint.'] })).toEqual(emptyCaseFile);
});

it.each([
  'not json',
  '[]',
  '{"charged-twice":{"actions":[{"type":"win"}],"notes":"","fingerprint":1}}',
])('counts unreadable data as nothing: %s', (value) => {
  const store = { getItem: () => value, setItem: () => undefined };
  expect(loadCaseFile(store, incident)).toEqual(emptyCaseFile);
  expect(startedIncidentIds(store)).toEqual([]);
});

it('carries on when the browser refuses to store anything', () => {
  const refuse = () => {
    throw new Error('blocked');
  };
  const store = { getItem: refuse, setItem: refuse };
  expect(() => saveCaseFile(store, incident, caseFile)).not.toThrow();
  expect(loadCaseFile(store, incident)).toEqual(emptyCaseFile);
});

it('lists only incidents where something was done', () => {
  const store = inMemoryStore();
  saveCaseFile(store, incident, { actions: [], notes: 'Vans?' });
  saveCaseFile(store, other, emptyCaseFile);
  expect(startedIncidentIds(store)).toEqual(['charged-twice']);
});

it('does not count blank notes as a start', () => {
  expect(hasStarted({ actions: [], notes: ' \n' })).toBe(false);
  expect(hasStarted({ actions: [{ type: 'open-hint' }], notes: '' })).toBe(true);
});
