import { marked } from 'marked';
import { useMemo } from 'react';

/** Text written in Markdown in this repo. Never give it anything a player typed. */
export function Prose({ markdown }: { markdown: string }) {
  const html = useMemo(() => marked.parse(markdown, { async: false }), [markdown]);
  return <ProseHtml html={html} />;
}

export function ProseHtml({ html }: { html: string }) {
  return <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />;
}
