import type { IncidentRecording } from '../../web/src/catalog/incidentRecording.ts';
import { colorFile } from '../code-colors/colorFile.ts';

/**
 * Adds colors to an incident's files and Fix options. A Fix option doesn't say which file its code
 * is for, so it's colored like the file with the cause.
 */
export function withColors(recording: IncidentRecording): IncidentRecording {
  return {
    ...recording,
    files: recording.files.map((file) => ({
      ...file,
      colored: colorFile(file.path, file.lines.join('\n')),
    })),
    fixes: recording.fixes.map((fix) => ({
      ...fix,
      colored: colorFile(recording.fault.file, fix.snippet),
    })),
  };
}
