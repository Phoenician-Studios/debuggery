/// <reference types="vitest/config" />
import { readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import type { Plugin } from 'vite';
import { readTopicContent } from './readTopic.ts';

const request = '/topic.json?content';

/**
 * Turns `dsa/<id>/topic.json?content` into everything in that folder. The site can then load a
 * topic in one request, and a topic with something missing fails the build.
 */
export function topicContent(): Plugin {
  return {
    name: 'topic-content',
    enforce: 'pre',
    configureVitest({ defineCacheKeyGenerator }) {
      // Vitest only looks at topic.json, so it would keep an old copy when another file changes.
      defineCacheKeyGenerator(({ id }) => (id.endsWith(request) ? false : undefined));
    },
    load(id) {
      if (!id.endsWith(request)) return undefined;
      const topicDir = dirname(id);
      for (const file of readdirSync(topicDir, { recursive: true, withFileTypes: true })) {
        if (file.isFile()) this.addWatchFile(join(file.parentPath, file.name));
      }
      // Marked as JavaScript, or Vite would go by the name and read it as JSON.
      return {
        code: `export default ${JSON.stringify(readTopicContent(topicDir))};`,
        moduleType: 'js',
      };
    },
  };
}
