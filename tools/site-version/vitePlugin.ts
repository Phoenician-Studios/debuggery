import type { Plugin } from 'vite';

/**
 * Writes the commit into index.html. Inside a script it would rename that file on every release, and
 * everyone would download it again.
 */
export function siteVersionTag(commit: string | undefined): Plugin {
  return {
    name: 'site-version',
    apply: 'build',
    transformIndexHtml: () => [
      { tag: 'meta', attrs: { name: 'version', content: versionOf(commit) }, injectTo: 'head' },
    ],
  };
}

export function versionOf(commit: string | undefined): string {
  return commit ? commit.slice(0, 12) : 'local';
}
