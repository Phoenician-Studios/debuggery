import type { LogLine } from './recording.ts';

/** A log line's fields the way they're shown, such as `order=F-2041 attempt=1`. */
export function fieldsText({ fields }: Pick<LogLine, 'fields'>): string {
  return Object.entries(fields)
    .map(([name, value]) => {
      const text = String(value);
      return `${name}=${text.includes(' ') ? `"${text}"` : text}`;
    })
    .join(' ');
}

/** The lines that contain every word of the filter, whatever the case and order. */
export function filterLogs(logs: readonly LogLine[], filter: string): LogLine[] {
  const words = filter.toLowerCase().split(/\s+/).filter(Boolean);
  return logs.filter((line) => {
    const text = `${line.at} ${line.level} ${line.message} ${fieldsText(line)}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
}
