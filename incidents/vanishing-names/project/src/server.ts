import type { Log } from './log.ts';
import type { SaveHistory } from './saveHistory.ts';
import { SaveConflict, type Schedule, type Schedules, type ScheduleUpdate } from './schedules.ts';
import { describeChange, type Change } from './shifts.ts';

export interface SaveRequest extends ScheduleUpdate {
  coordinator: string;
  /** What the coordinator did since their last save. */
  changes: Change[];
}

export interface ServerDeps {
  schedules: Schedules;
  history: SaveHistory;
  log: Log;
}

/** What the schedule page can ask the server to do. */
export class Server {
  private readonly deps: ServerDeps;

  constructor(deps: ServerDeps) {
    this.deps = deps;
  }

  async open(id: string, coordinator: string): Promise<Schedule> {
    const schedule = this.deps.schedules.get(id);
    this.deps.log.info('schedule opened', { by: coordinator, id, version: schedule.version });
    return schedule;
  }

  /** Returns the new version. The page gets a SaveConflict if it has to load the schedule again. */
  async save({ id, shifts, basedOn, coordinator, changes }: SaveRequest): Promise<number> {
    const { schedules, history, log } = this.deps;
    try {
      const version = schedules.save({ id, shifts, basedOn });
      history.add({ scheduleId: id, version, basedOn, savedBy: coordinator, shifts });
      const what = changes.map(describeChange).join(', ');
      log.info('schedule saved', { by: coordinator, id, version, what });
      return version;
    } catch (error) {
      if (error instanceof SaveConflict) {
        log.warn('save refused, somebody else saved first', { by: coordinator, id, basedOn });
      }
      throw error;
    }
  }
}
