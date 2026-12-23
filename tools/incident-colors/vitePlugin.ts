import type { Plugin } from 'vite';
import { colorCode } from '../../web/src/editor/colorCode.ts';
import { incidentRecordingSchema } from '../../web/src/incidents/recording.ts';

const recordingFile = /\/web\/src\/incidents\/recordings\/[a-z0-9-]+\.json$/;

/** Colors an incident's code and Fix options during the build, as `levelColors` does for Levels. */
export function incidentColors(): Plugin {
  return {
    name: 'incident-colors',
    enforce: 'pre',
    transform(json, id) {
      if (!recordingFile.test(id)) return undefined;
      const recording = incidentRecordingSchema.parse(JSON.parse(json));
      const colored = {
        ...recording,
        files: recording.files.map((file) => ({
          ...file,
          colored: colorCode(file.lines.join('\n'), 'typescript'),
        })),
        fixes: recording.fixes.map((fix) => ({
          ...fix,
          colored: colorCode(fix.snippet, 'typescript'),
        })),
      };
      return { code: `export default ${JSON.stringify(colored)};`, moduleType: 'js', map: null };
    },
  };
}
