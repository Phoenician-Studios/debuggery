import { Marked } from 'marked';
import { useMemo } from 'react';
import type { ColoredLine } from '../code/coloredLine.ts';
import { colorCode } from '../editor/colorCode.ts';

const markdownWithColor = new Marked({
  renderer: {
    code({ text, lang }) {
      if (lang !== 'ts') return false;
      return `<pre><code>${colorCode(text, 'typescript').map(lineHtml).join('\n')}</code></pre>\n`;
    },
  },
});

/** Text written in Markdown in this repo. Never give it anything a player typed. */
export function Prose({ markdown }: { markdown: string }) {
  const html = useMemo(() => markdownWithColor.parse(markdown, { async: false }), [markdown]);
  return <ProseHtml html={html} />;
}

export function ProseHtml({ html }: { html: string }) {
  return <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />;
}

const lineHtml = (line: ColoredLine) =>
  line
    .map(([text, className]) =>
      className ? `<span class="${className}">${escapeHtml(text)}</span>` : escapeHtml(text),
    )
    .join('');

const escapeHtml = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
