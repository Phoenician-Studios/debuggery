export function findBadBracket(text: string): number | null {
  const pairs = ['()', '[]', '{}'];
  for (const [opener = '', closer = ''] of pairs) {
    const open: number[] = [];
    for (let position = 0; position < text.length; position += 1) {
      if (text[position] === opener) open.push(position);
      if (text[position] === closer && open.pop() === undefined) return position;
    }
    if (open[0] !== undefined) return open[0];
  }
  return null;
}
