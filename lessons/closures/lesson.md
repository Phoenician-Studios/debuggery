> A **closure** is a function together with the variables of the scope it was created in. It can still read and change them after the code around it has finished.

You use closures whenever a function needs to remember something between calls. A click handler remembers which button it belongs to, and a search box remembers the timer that it has to cancel.

JavaScript has **lexical scope**, which means that the variables a function can see depend on where the function is written, and not on where it's called. Here, a function creates a counter and returns another function that uses it:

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

`createCounter` has long returned, and `count` is still there, because the inner function still uses it. No other code can reach it. That makes a closure a simple way to keep state private: the count can only go up by one, and only through this function.

## Every call creates a new one

Each call to `createCounter` runs `let count = 0` again, so each counter has a count of its own. A function that creates others like this is called a **factory**. A shop uses it to count its visitors and its orders separately:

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

If you moved `let count` above the function, both counters would share it. Where you declare a variable decides who shares it, and that's often the whole answer to a bug in which two parts of a page influence each other.

## Wrap a function

Many useful helpers take a function and return a better one. **Memoize** keeps earlier results, **debounce** waits until the calls have stopped, and **throttle** lets one call through in each period. All of them have the same structure: they remember something in the outer function, and use it in the inner one.

The simplest version counts how often a function is called:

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

`calls` is what this wrapper remembers. A memoize function would remember a Map of results in its place, and a debounce function would remember a timer.

`Args` and `Result` are type parameters. TypeScript fills them in from the function that you pass, so `add` still takes two numbers and still returns one. The lesson on [generics](/#/lessons/generics) explains them.

## A closure remembers the variable

A closure doesn't keep a copy of the value. It reads the variable at the moment when it runs, so it sees whatever is in there by then:

```ts
let greeting = 'Hello';
const greet = () => `${greeting}, Ana`;
greeting = 'Good evening';
console.log(greet());
```

```output
Good evening, Ana
```

That's behind a well-known question. If you create callbacks in a loop that starts with `for (var i = 0; i < 3; i++)`, and they run later, all of them print 3. They share a single `i`, and by then it has reached 3. With `let`, each round of the loop has an `i` of its own, and they print 0, 1 and 2.

Because the closure needs the variable, JavaScript has to keep it in memory for as long as the function exists. That's rarely a problem. When a function lives as long as the page and refers to something large, it's one of the causes of a [memory leak](/#/lessons/memory-leaks).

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
