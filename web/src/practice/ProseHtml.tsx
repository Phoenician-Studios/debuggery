/** Text from this repo that's already HTML. Never give it anything a player typed. */
export function ProseHtml({ html }: { html: string }) {
  return <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />;
}
