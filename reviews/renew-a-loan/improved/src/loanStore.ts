import type { DatabaseSync } from 'node:sqlite';

export interface Loan {
  id: string;
  toolId: string;
  memberId: string;
  dueOn: string;
  /** Null while the member still has the tool. */
  returnedOn: string | null;
  renewals: number;
}

export interface WaitingMember {
  name: string;
  phone: string;
}

const loanColumns = `id, tool_id AS toolId, member_id AS memberId, due_on AS dueOn,
  returned_on AS returnedOn, renewals`;

export class LoanStore {
  private readonly db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.db = db;
  }

  /** Runs the work alone: nothing else can change the database until it's done. */
  inTransaction<Result>(work: () => Result): Result {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const result = work();
      this.db.exec('COMMIT');
      return result;
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }
  }

  find(id: string): Loan | undefined {
    const row = this.db.prepare(`SELECT ${loanColumns} FROM loans WHERE id = ?`).get(id);
    return row as Loan | undefined;
  }

  /** Who's next for a tool, for the desk to call when it comes back. */
  waitingFor(toolId: string): WaitingMember[] {
    const rows = this.db
      .prepare('SELECT name, phone FROM waiting_list WHERE tool_id = ? ORDER BY joined_on')
      .all(toolId);
    return rows as unknown as WaitingMember[];
  }

  saveRenewal(id: string, dueOn: string, renewals: number): void {
    this.db
      .prepare('UPDATE loans SET due_on = ?, renewals = ? WHERE id = ?')
      .run(dueOn, renewals, id);
  }
}
