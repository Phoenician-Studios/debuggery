> **`this`** is a value that JavaScript sets each time an ordinary function is called, usually to the object that it was called on. It depends on how the function is called, not on where it's written.

If you know Java or C#, that's a surprise, because `this` is always the current object there. In JavaScript, the same method can have a different `this` in each call, and it can lose it altogether when you pass the method to other code. Many of the errors that say "Cannot read properties of undefined" come from exactly that.

To find out what `this` is, look at the call, at whatever is to the left of the dot. In this example, one function describes two lamps:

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

There's a single function, and it gave three answers. In the last line, `call` sets `this` directly. The related method `bind` returns a new function in which `this` is settled for good.

## Losing it

When you pass a method to other code, you pass only the function. The object to the left of the dot isn't passed with it. Whoever calls the function later calls it without an object, and then `this` is `undefined`:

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

`watch.tick` without the parentheses only looks the function up. From then on, the code that calls it decides what `this` is. `items.map(this.format)` calls it without an object, as the example does, so you get an error. In a browser, `setTimeout(watch.tick, 1000)` sets `this` to the window, and `button.addEventListener('click', this.save)` sets it to the button. Nothing throws there, and that's worse: `this.seconds += 1` writes `NaN` to an object that has nothing to do with the stopwatch.

One fix works for all of them, and it's the first call in the example: pass an arrow function that calls the method. A bound function, `watch.tick.bind(watch)`, does the same.

TypeScript doesn't complain, because the parameters and the result all match. The lint rule `@typescript-eslint/unbound-method` does.

## Arrow functions don't have one

An arrow function has no `this` of its own. It uses the one from the code around it, as it would use any other variable from there, which is called **lexical** `this`. That makes arrow functions a good choice for callbacks, and a bad one for the methods of an object literal. Here, a trip adds up its legs and allows for a break after each of them:

```ts
class Trip {
  private readonly breakMinutes = 10;
  private readonly legs = [45, 80];

  // An arrow in a field keeps its object wherever you pass it.
  readonly describe = () => `${this.total()} minutes`;

  total(): number {
    return this.legs.reduce((sum, leg) => sum + leg + this.breakMinutes, 0);
  }
}

const { describe } = new Trip();
console.log(describe());
```

```output
145 minutes
```

The arrow function in `reduce` finds the trip because `total` was called on it. `describe` finds it because the field was created together with the trip, and it still works after being taken out of the object. Every trip gets its own copy of such a field, though. Use it for the functions that you hand out, and write the others as ordinary methods.

## The four kinds of call

For any call of an ordinary function, one of these applies:

1. `new Thing()`: `this` is the new object.
2. `f.call(x)` or `f.bind(x)`: `this` is `x`.
3. `x.f()`: `this` is `x`.
4. `f()`: `this` is `undefined` in strict mode, which modules and classes always use. In an older script without it, `this` is the global object, which is the window in a browser.

When you pass a function to other code, that code makes the call. `map` and most libraries use the fourth kind, while `setTimeout` and `addEventListener` choose a `this` of their own.

## Explain it

Answer out loud before you open the points: **why does a method lose its `this` when you pass it as a callback?**

<details>
<summary>What a good answer covers</summary>

- `this` is set by the call. Where the method is written doesn't matter.
- `watch.tick()` is called on `watch`. Passed as a value, it's only a function, and other code decides how to call it.
- `map` calls it with nothing to the left of a dot. In a module or a class, that makes `this` `undefined`.
- `addEventListener` sets `this` to the element, and `setTimeout` in a browser to the window. Then nothing throws, and the method works on the wrong object.
- Pass an arrow function that calls the method, or a bound one: `watch.tick.bind(watch)`.
- An arrow function has no `this` of its own and uses the one around it.

</details>
