import type { DatabaseSync } from 'node:sqlite';

export interface Question {
  id: string;
  text: string;
  sentAt: string;
}

export interface NewQuestions {
  count: number;
  /** When the last of them was sent. */
  newestSentAt: string;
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

  /** The questions that no email has counted, or null when there are none. */
  findNew(): NewQuestions | null {
    const row = this.db
      .prepare(
        `SELECT COUNT(*) AS count, MAX(sent_at) AS newestSentAt FROM questions
         WHERE is_answered = 0
           AND sent_at > COALESCE((SELECT announced_up_to FROM office_notice), '')`,
      )
      .get() as { count: number; newestSentAt: string | null };
    return row.newestSentAt ? { count: row.count, newestSentAt: row.newestSentAt } : null;
  }

  /** Remembers that an email has counted these. */
  markAnnounced({ newestSentAt }: NewQuestions): void {
    this.db
      .prepare(
        `INSERT INTO office_notice (id, announced_up_to) VALUES (1, ?)
         ON CONFLICT (id) DO UPDATE SET announced_up_to = excluded.announced_up_to`,
      )
      .run(newestSentAt);
  }
}
