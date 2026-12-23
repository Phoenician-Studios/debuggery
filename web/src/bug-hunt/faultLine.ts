import type { Recording } from '../levels/recording.ts';

/** The code on the faulty line, without its indentation. */
export function faultLine({ files, fault }: Pick<Recording, 'files' | 'fault'>): string {
  const file = files.find(({ path }) => path === fault.file);
  return file?.lines[fault.line - 1]?.trim() ?? '';
}
