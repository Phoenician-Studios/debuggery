import type { ProjectExample } from './example.ts';

/**
 * The page of an example about HTML and CSS. A lesson usually shows only what's in the body, so
 * this adds the rest and loads the stylesheets and scripts. A file that starts with a doctype is
 * a whole page already.
 */
export function pageOf(files: ProjectExample['files']): string {
  const content = files.find(({ name }) => name.endsWith('.html'))?.code ?? '';
  if (content.startsWith('<!doctype')) return content;
  const named = (ending: string) => files.map(({ name }) => name).filter((n) => n.endsWith(ending));
  const styles = named('.css').map((name) => `<link rel="stylesheet" href="${name}">`);
  const scripts = named('.ts')
    .filter((name) => name !== 'hidden.ts')
    .map((name) => `<script type="module" src="${name.replace(/ts$/, 'js')}"></script>`);
  const head = ['<title>Example</title>', ...styles, ...scripts].join('');
  return `<!doctype html><html lang="en"><head>${head}</head><body>${content}</body></html>`;
}
