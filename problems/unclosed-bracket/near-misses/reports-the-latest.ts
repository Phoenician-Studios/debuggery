const openerFor: Record<string, string> = { ')': '(', ']': '[', '}': '{' };

export function findBadBracket(text: string): number | null {
  const open: number[] = [];
  for (let position = 0; position < text.length; position += 1) {
    const character = text.charAt(position);
    if ('([{'.includes(character)) open.push(position);
    if (')]}'.includes(character)) {
      const opener = open.pop();
      if (opener === undefined || text[opener] !== openerFor[character]) return position;
    }
  }
  return open.pop() ?? null;
}
