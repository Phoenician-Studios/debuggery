import type { Plugin } from 'vite';
import { incidentRecordingSchema } from '../../web/src/catalog/incidentRecording.ts';
import { withColors } from './withColors.ts';

const recordingFile = /\/web\/src\/incidents\/recordings\/[a-z0-9-]+\.json$/;

/** Colors an incident's code and Fix options during the build, as `levelColors` does for Levels. */
export function incidentColors(): Plugin {
  return {
    name: 'incident-colors',
    enforce: 'pre',
    transform(json, id) {
      if (!recordingFile.test(id)) return undefined;
      const recording = withColors(incidentRecordingSchema.parse(JSON.parse(json)));
      return { code: `export default ${JSON.stringify(recording)};`, moduleType: 'js', map: null };
    },
  };
}
