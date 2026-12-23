import type { Clock } from './clock.ts';
import { ScheduleEditor } from './scheduleEditor.ts';
import type { Server } from './server.ts';

const autosaveMs = 30_000;

export interface PageDeps {
  server: Server;
  clock: Clock;
}

/** Opens a schedule in a coordinator's browser. It stays open until they close the tab. */
export async function openSchedulePage(
  scheduleId: string,
  coordinator: string,
  { server, clock }: PageDeps,
) {
  const schedule = await server.open(scheduleId, coordinator);
  const editor = new ScheduleEditor(server, coordinator, schedule);
  const stopAutosave = clock.every(autosaveMs, () => editor.save());
  return { editor, close: stopAutosave };
}
