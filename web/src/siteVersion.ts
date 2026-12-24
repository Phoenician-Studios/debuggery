/** The commit this page was built from. The build writes it into index.html. */
export function siteVersion(): string {
  return document.querySelector<HTMLMetaElement>('meta[name="version"]')?.content ?? 'local';
}
