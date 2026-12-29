import type { DatabaseSync } from 'node:sqlite';
import type { Message, Usage } from './provider.ts';

/** What was said in each conversation, and what the provider charged for each response. */
export class Conversations {
  private readonly db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.db = db;
  }

  messagesOf(conversation: string): Message[] {
    return this.db
      .prepare('SELECT role, content FROM messages WHERE conversation = ? ORDER BY id')
      .all(conversation) as unknown as Message[];
  }

  add(conversation: string, { role, content }: Message): void {
    this.db
      .prepare('INSERT INTO messages (conversation, role, content) VALUES (?, ?, ?)')
      .run(conversation, role, content);
  }

  addUsage(conversation: string, at: Date, usage: Usage): void {
    const { inputTokens, cachedTokens, outputTokens } = usage;
    this.db
      .prepare('INSERT INTO responses VALUES (?, ?, ?, ?, ?)')
      .run(conversation, at.toISOString(), inputTokens, cachedTokens, outputTokens);
  }
}
