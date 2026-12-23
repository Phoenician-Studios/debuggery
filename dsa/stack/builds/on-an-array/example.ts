class Stack<T> {
  readonly #items: T[] = [];

  get isEmpty(): boolean {
    return this.#items.length === 0;
  }

  push(item: T): void {
    this.#items.push(item);
  }

  pop(): T {
    const top = this.peek();
    this.#items.length -= 1;
    return top;
  }

  peek(): T {
    if (this.isEmpty) throw new Error('The stack is empty');
    return this.#items[this.#items.length - 1];
  }
}

const closes = new Map([
  [')', '('],
  [']', '['],
  ['}', '{'],
]);

function isBalanced(text: string): boolean {
  const open = new Stack<string>();
  for (const character of text) {
    if ('([{'.includes(character)) open.push(character);
    const opener = closes.get(character);
    if (opener && (open.isEmpty || open.pop() !== opener)) return false;
  }
  return open.isEmpty;
}

for (const text of ['f(a[0])', '(]', '(()', ')']) {
  console.log(`${text} is ${isBalanced(text) ? 'balanced' : 'not balanced'}`);
}
