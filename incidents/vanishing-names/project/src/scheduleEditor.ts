import type { Server } from './server.ts';
import { SaveConflict, type Schedule } from './schedules.ts';
import { applyChange, type Change, type Shifts } from './shifts.ts';

/** The schedule as one coordinator sees it on their page, with the changes they haven't saved. */
export class ScheduleEditor {
  private readonly server: Server;
  private readonly coordinator: string;
  private schedule: Schedule;
  private unsaved: Change[] = [];

  constructor(server: Server, coordinator: string, schedule: Schedule) {
    this.server = server;
    this.coordinator = coordinator;
    this.schedule = schedule;
  }

  get shifts(): Shifts {
    return this.schedule.shifts;
  }

  change(change: Change): void {
    this.schedule = { ...this.schedule, shifts: applyChange(this.shifts, change) };
    this.unsaved.push(change);
  }

  async save(): Promise<void> {
    if (this.unsaved.length === 0) return;
    const { id, version, shifts } = this.schedule;
    const { coordinator, unsaved: changes } = this;
    try {
      const saved = await this.server.save({ id, shifts, basedOn: version, coordinator, changes });
      this.schedule = { id, shifts, version: saved };
      this.unsaved = [];
    } catch (error) {
      if (!(error instanceof SaveConflict)) throw error;
      await this.loadAgain();
      await this.save();
    }
  }

  /** Gets the newest schedule and makes this coordinator's own changes to it again. */
  private async loadAgain(): Promise<void> {
    const newest = await this.server.open(this.schedule.id, this.coordinator);
    this.schedule = { ...newest, shifts: this.unsaved.reduce(applyChange, newest.shifts) };
  }
}
