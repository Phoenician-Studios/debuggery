import { ScheduleEditor } from './scheduleEditor.ts';
import type { Server } from './server.ts';

export interface PageDeps {
  server: Server;
}

/** Opens a schedule in a coordinator's browser. It stays open until they close the tab. */
export async function openSchedulePage(
  scheduleId: string,
  coordinator: string,
  { server }: PageDeps,
) {
  const schedule = await server.open(scheduleId, coordinator);
  const editor = new ScheduleEditor(server, coordinator, schedule);
  return { editor, close: () => {} };
}
