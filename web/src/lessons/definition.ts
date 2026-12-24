/**
 * Whether a page starts by saying what its subject is: a quote whose first paragraph has the term
 * in bold near the start, as in "A **stack** is a collection where ...".
 */
export function opensWithDefinition(html: string): boolean {
  return /^<blockquote>\n<p>(?:[^<]{0,40})<strong>.+?<\/strong>/.test(html);
}
