import type { DatabaseSync } from 'node:sqlite';

export interface Question {
  id: string;
  text: string;
  sentAt: string;
}

export class QuestionStore {
  private readonly db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.db = db;
  }

  save({ id, text, sentAt }: Question): void {
    this.db
      .prepare('INSERT INTO questions (id, text, sent_at) VALUES (?, ?, ?)')
      .run(id, text, sentAt);
  }

  /** What the office still has to answer, the newest first. */
  listOpen(): Question[] {
    const rows = this.db
      .prepare(
        `SELECT id, text, sent_at AS sentAt FROM questions
         WHERE is_answered = 0 ORDER BY sent_at DESC`,
      )
      .all();
    return rows as unknown as Question[];
  }

  markAnswered(id: string): void {
    this.db.prepare('UPDATE questions SET is_answered = 1 WHERE id = ?').run(id);
  }
}
