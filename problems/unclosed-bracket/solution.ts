const openerFor = new Map([
  [')', '('],
  [']', '['],
  ['}', '{'],
]);
const openers = new Set(openerFor.values());

export function findBadBracket(text: string): number | null {
  const open: { bracket: string; index: number }[] = [];

  for (let index = 0; index < text.length; index += 1) {
    const character = text.charAt(index);
    if (openers.has(character)) {
      open.push({ bracket: character, index });
    } else if (openerFor.has(character)) {
      if (open.pop()?.bracket !== openerFor.get(character)) return index;
    }
  }
  return open[0]?.index ?? null;
}
