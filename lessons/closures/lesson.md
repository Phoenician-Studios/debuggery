> A **closure** is a function together with the variables of the scope it was created in. It can still read and change them after the code around it has finished.

JavaScript has lexical scope: which variables a function can see depends on where it's written, not on where it's called.

```ts
function createCounter() {
  let count = 0;
  return () => {
    count += 1;
    return count;
  };
}

const next = createCounter();
console.log(next(), next(), next());
```

```output
1 2 3
```

`createCounter` returned long ago, and `count` is still there, because the inner function still uses it. Nothing else can reach it. That makes a closure a simple way to keep state private.

## Every call makes a new one

Each call to `createCounter` runs `let count = 0` again, so each counter has its own. A function that makes others like this is called a **factory**.

```ts
function createCounter() {
  let count = 0;
  return () => (count += 1);
}

const visitors = createCounter();
const orders = createCounter();
visitors();
visitors();
console.log(visitors(), orders());
```

```output
3 1
```

Move `let count` above the function and both counters would share it. Where you declare the variable decides who shares it.

## Wrapping a function

Interview questions like to ask for a function that takes a function and returns a better one. They all have the same shape: remember something outside, and use it inside. **Memoize** keeps earlier results, **debounce** waits until the calls have stopped, and **throttle** lets one through in each period.

```ts
function countCalls<Args extends unknown[], Result>(run: (...args: Args) => Result) {
  let calls = 0;
  return (...args: Args): Result => {
    calls += 1;
    console.log(`call ${calls}`);
    return run(...args);
  };
}

const add = countCalls((a: number, b: number) => a + b);
console.log(add(1, 2));
console.log(add(3, 4));
```

```output
call 1
3
call 2
7
```

`Args` and `Result` are type parameters. TypeScript fills them in from the function you pass, so `add` still takes two numbers and still returns one. You can use the shape without following every angle bracket. [The lesson on generics](/#/lessons/generics) explains them.

## It's the variable that's remembered

A closure doesn't take a snapshot of the value. It reads the variable when it runs.

That's behind a well-known question: callbacks made in a `for (var i = 0; i < 3; i++)` loop all print 3, because they share one `i`. With `let`, each round of the loop has its own `i`, and they print 0, 1 and 2.

```ts
let greeting = 'Hello';
const greet = () => `${greeting}, Ana`;
greeting = 'Good evening';
console.log(greet());
```

```output
Good evening, Ana
```

## Explain it

Answer out loud before you open the points: **what is a closure, and what would you use one for?**

<details>
<summary>What a good answer covers</summary>

- A function together with the variables of the scope it was created in.
- It can use them after the outer function has returned, and it sees their current value, not a copy.
- Private state is one use: a counter that can only be changed through the function.
- Others are memoize, debounce, and callbacks that need to remember something.
- The cost: whatever the function uses stays in memory for as long as the function does.

</details>
