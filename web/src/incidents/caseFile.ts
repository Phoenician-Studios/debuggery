import { z } from 'zod/mini';
import type { IncidentRecording } from '../catalog/incidentRecording.ts';
import { hashString } from '../random.ts';
import type { KeyValueStore } from '../storage/store.ts';
import type { InvestigationAction } from './investigation.ts';

const storageKey = 'debuggery.incidents.investigations';

const actionSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('open-hint') }),
  z.object({
    type: z.literal('accuse-line'),
    line: z.object({ file: z.string(), line: z.number() }),
  }),
  z.object({ type: z.literal('choose-fix'), fixId: z.string() }),
  z.object({ type: z.literal('choose-prevention'), preventionId: z.string() }),
  z.object({
    type: z.literal('toggle-pin'),
    pin: z.object({ id: z.string(), source: z.string(), text: z.string() }),
  }),
]);

const savedSchema = z.object({
  /** Tells whether the incident is still the one that was played. */
  fingerprint: z.number(),
  actions: z.array(actionSchema),
  notes: z.string(),
});

/** An investigation as what the player did, which gives the same result when done again. */
export interface CaseFile {
  actions: readonly InvestigationAction[];
  notes: string;
}

export const emptyCaseFile: CaseFile = { actions: [], notes: '' };

export function hasStarted({ actions, notes }: CaseFile): boolean {
  return actions.length > 0 || notes.trim() !== '';
}

/** What the player did so far, or nothing if the incident has changed since. */
export function loadCaseFile(store: KeyValueStore, incident: IncidentRecording): CaseFile {
  const saved = savedSchema.safeParse(loadAll(store)[incident.id]);
  if (!saved.success) return emptyCaseFile;
  const { fingerprint, actions, notes } = saved.data;
  if (fingerprint !== fingerprintOf(incident)) return emptyCaseFile;
  return { actions, notes };
}

/** If storage is full or blocked, the investigation only lasts for this visit. */
export function saveCaseFile(
  store: KeyValueStore,
  incident: IncidentRecording,
  caseFile: CaseFile,
): void {
  const saved = { fingerprint: fingerprintOf(incident), ...caseFile };
  saveAll(store, { ...loadAll(store), [incident.id]: saved });
}

/** The incidents with something saved, whether or not they were resolved in the end. */
export function startedIncidentIds(store: KeyValueStore): string[] {
  return Object.entries(loadAll(store)).flatMap(([id, value]) => {
    const saved = savedSchema.safeParse(value);
    return saved.success && hasStarted(saved.data) ? [id] : [];
  });
}

const fingerprints = new WeakMap<IncidentRecording, number>();

/**
 * Any change counts, even to the wording, because a pin or a note may be about it. The colors of
 * the code don't, since they come from the build and nobody writes about them.
 */
function fingerprintOf(incident: IncidentRecording): number {
  const known = fingerprints.get(incident);
  if (known !== undefined) return known;
  const withoutColors = JSON.stringify(incident, (key, value: unknown) =>
    key === 'colored' ? undefined : value,
  );
  const fingerprint = hashString(withoutColors);
  fingerprints.set(incident, fingerprint);
  return fingerprint;
}

function loadAll(store: KeyValueStore): Record<string, unknown> {
  try {
    const parsed = z
      .record(z.string(), z.unknown())
      .safeParse(JSON.parse(store.getItem(storageKey) ?? '{}'));
    return parsed.success ? parsed.data : {};
  } catch {
    return {};
  }
}

function saveAll(store: KeyValueStore, all: Record<string, unknown>): void {
  try {
    store.setItem(storageKey, JSON.stringify(all));
  } catch {
    // What's on the page is still right.
  }
}
