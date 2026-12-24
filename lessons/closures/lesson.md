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

Each call to `createCounter` runs `let count = 0` again, so each counter has its own.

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

Interview questions like to ask for a function that takes a function and returns a better one. They all have the same shape: remember something outside, and use it inside.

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

`Args` and `Result` are type parameters. TypeScript fills them in from the function you pass, so `add` still takes two numbers and still returns one. You can use the shape without following every angle bracket. [The lesson on generics](#/lessons/generics) explains them.

## It's the variable that's remembered

A closure doesn't take a snapshot of the value. It reads the variable when it runs.

```ts
let greeting = 'Hello';
const greet = () => `${greeting}, Ana`;
greeting = 'Good evening';
console.log(greet());
```

```output
Good evening, Ana
```
