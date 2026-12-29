import { DatabaseSync } from 'node:sqlite';
import { Assistant, type AssistantDeps } from '../src/assistant.ts';
import { Conversations } from '../src/conversations.ts';
import { writeInstructions } from '../src/instructions.ts';
import type { LogFields } from '../src/log.ts';
import { modelSettings } from '../src/modelSettings.ts';
import { StandInProvider } from './standInProvider.ts';

export interface LogLine {
  at: string;
  level: 'info';
  message: string;
  fields: LogFields;
}

/** The ferry line's assistant on an empty database, with a clock we control. */
export function openTestFerries(start = '2026-11-17T12:00:00Z') {
  let time = new Date(start);
  const now = () => time;
  const db = new DatabaseSync(':memory:');
  db.exec(`
    CREATE TABLE messages (
      id INTEGER PRIMARY KEY,
      conversation TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL
    );
    CREATE INDEX messages_by_conversation ON messages (conversation);
    CREATE TABLE responses (
      conversation TEXT NOT NULL,
      at TEXT NOT NULL,
      input_tokens INTEGER NOT NULL,
      cached_tokens INTEGER NOT NULL,
      output_tokens INTEGER NOT NULL
    );
  `);
  const lines: LogLine[] = [];
  const log = {
    info: (message: string, fields: LogFields) =>
      void lines.push({ at: now().toISOString(), level: 'info', message, fields }),
  };
  const provider = new StandInProvider(now);
  const conversations = new Conversations(db);

  /** Starts the assistant, with earlier versions of what a deploy changed if there are any. */
  const startAssistant = (earlier: Partial<AssistantDeps> = {}) =>
    new Assistant({
      provider,
      writeInstructions,
      settings: modelSettings,
      conversations,
      log,
      now,
      ...earlier,
    });
  return { db, lines, log, provider, startAssistant, moveTo: (at: Date) => (time = at) };
}
