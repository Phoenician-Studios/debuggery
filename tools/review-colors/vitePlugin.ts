import type { Plugin } from 'vite';
import { reviewRecordingSchema } from '../../web/src/catalog/reviewRecording.ts';
import { colorDiff } from './colorDiff.ts';

const recordingFile = /\/web\/src\/reviews\/recordings\/[a-z0-9-]+\.json$/;

/** Colors a code review's diff during the build, as `levelColors` does for Levels. */
export function reviewColors(): Plugin {
  return {
    name: 'review-colors',
    enforce: 'pre',
    transform(json, id) {
      if (!recordingFile.test(id)) return undefined;
      const recording = reviewRecordingSchema.parse(JSON.parse(json));
      const colored = {
        ...recording,
        files: recording.files.map((file) => ({
          ...file,
          colored: colorDiff(file.path, file.lines),
        })),
      };
      return { code: `export default ${JSON.stringify(colored)};`, moduleType: 'js', map: null };
    },
  };
}
