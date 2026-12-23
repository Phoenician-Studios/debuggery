import type { Plugin } from 'vite';
import { recordingSchema } from '../../web/src/levels/recording.ts';
import { withColors } from './withColors.ts';

const recordingFile = /\/web\/src\/levels\/recordings\/[a-z0-9-]+\.json$/;

/**
 * Colors the code in every Recording while the site is built. The parsers that do it are 70 kB
 * compressed, so a Level is much quicker to open when the player's browser doesn't need them.
 */
export function levelColors(): Plugin {
  return {
    name: 'level-colors',
    enforce: 'pre',
    transform(json, id) {
      if (!recordingFile.test(id)) return undefined;
      const recording = withColors(recordingSchema.parse(JSON.parse(json)));
      return { code: `export default ${JSON.stringify(recording)};`, moduleType: 'js', map: null };
    },
  };
}
