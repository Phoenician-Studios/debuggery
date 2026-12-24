/** What the website says about a tea. */
export function stockText(boxes: number): string {
  if (boxes <= 0) return 'Sold out';
  if (boxes < 10) return `Only ${boxes} left`;
  return 'In stock';
}
