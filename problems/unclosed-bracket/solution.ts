const openerFor = new Map([
  [')', '('],
  [']', '['],
  ['}', '{'],
]);
const openers = new Set(openerFor.values());

export function findBadBracket(text: string): number | null {
  const open: { bracket: string; position: number }[] = [];

  for (let position = 0; position < text.length; position += 1) {
    const character = text.charAt(position);
    if (openers.has(character)) {
      open.push({ bracket: character, position });
    } else if (openerFor.has(character)) {
      if (open.pop()?.bracket !== openerFor.get(character)) return position;
    }
  }
  return open[0]?.position ?? null;
}
