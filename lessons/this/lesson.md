> **`this`** is a value that JavaScript sets each time an ordinary function is called, usually to the object it was called on. It depends on how the function is called, not on where it's written.

In most languages, `this` belongs to the class a method is written in. Here, look at what's to the left of the dot when the function is called. Arrow functions are the exception, because they use the `this` of the code around them.

```ts
const lamp = {
  room: 'kitchen',
  describe() {
    return `the ${this.room} lamp`;
  },
};
const spare = { room: 'cellar', describe: lamp.describe };

console.log(lamp.describe());
console.log(spare.describe());
console.log(lamp.describe.call({ room: 'garden' }));
```

```output
the kitchen lamp
the cellar lamp
the garden lamp
```

It's one function, and it gave three answers. `call` lets you say what `this` should be, and `bind` makes a new function in which it's settled for good.

## Losing it

Pass a method somewhere as a value, and the dot stays behind. Whoever calls it later calls a plain function, and `this` is `undefined`.

```ts
class Stopwatch {
  private seconds = 0;

  tick(): void {
    this.seconds += 1;
    console.log(`${this.seconds} s`);
  }
}

const watch = new Stopwatch();
const everySecond = (callback: () => void) => callback();

everySecond(() => watch.tick());
try {
  everySecond(watch.tick);
} catch (error) {
  console.log(error instanceof TypeError);
}
```

```output
1 s
true
```

`watch.tick` without the parentheses only looks the function up. It happens with `setTimeout(watch.tick, 1000)`, `button.addEventListener('click', this.save)` and `items.map(this.format)`. TypeScript doesn't complain, because the parameters and the result all match. The lint rule `@typescript-eslint/unbound-method` does.

## Arrow functions don't have one

An arrow function has no `this` of its own. It uses the one from around it, like any other outside variable, which is called **lexical** `this`. That makes it right for callbacks, and wrong for methods of an object literal.

```ts
class Cart {
  private readonly discount = 0.5;
  private readonly prices = [20, 8];

  // An arrow in a field keeps its object wherever you pass it.
  readonly describe = () => `${this.total()} euros`;

  total(): number {
    return this.prices.reduce((sum, price) => sum + price * this.discount, 0);
  }
}

const { describe } = new Cart();
console.log(describe());
```

```output
14 euros
```

The arrow in `reduce` finds the cart because `total` was called on it. `describe` finds it because the field was created while the cart was. Such a field is made anew for every object, so use it for functions you hand out, and not for every method.

## In short

1. `new Thing()`: the new object.
2. `f.call(x)`, `f.bind(x)`: `x`.
3. `x.f()`: `x`.
4. `f()`: `undefined`, or the whole window in old scripts that aren't modules.

An arrow function ignores all four.

## Explain it

Answer out loud before you open the points: **why is `this` undefined when you pass a method as a callback?**

<details>
<summary>What a good answer covers</summary>

- `this` is set by the call, not by where the method is written.
- `watch.tick()` is called on `watch`. Passed as a value, it's later called as a plain function, with nothing to the left of a dot.
- In a module or a class that makes `this` `undefined`.
- Pass an arrow function that calls the method, or a bound one: `watch.tick.bind(watch)`.
- An arrow function has no `this` of its own and uses the one around it.

</details>
