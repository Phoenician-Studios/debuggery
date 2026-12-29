## calling

```ts
function withTip(bill: number, percent: number): number {
  return bill + Math.round((bill * percent) / 100);
}

console.log(withTip(4000, 15));
```

```output
4600
```

The type after the parentheses is what the function returns. A function without a `return` returns `undefined`.

## optional

```ts
function withTip(bill: number, percent = 10): number {
  return bill + Math.round((bill * percent) / 100);
}

console.log(withTip(4000));
console.log(withTip(4000, 15));
```

```output
4400
4600
```

`percent = 10` is a **default parameter**. It's used when the caller leaves the argument out or passes `undefined`. JavaScript evaluates it again for every call, so a default such as `[]` is a new array each time.

## many

```ts
function order(table: number, ...dishes: string[]) {
  return `Table ${table}: ${dishes.join(' and ')}`;
}

console.log(order(4, 'soup', 'bread'));
```

```output
Table 4: soup and bread
```

A parameter with three dots is a **rest parameter**, and it collects the remaining arguments in an array. In a call, the dots are **spread syntax** and do the opposite: `order(4, ...dishes)` passes the items of an array as separate arguments.

## changing

```ts
function change(count: number, names: string[]) {
  count = 99;
  names.push('Bo');
  names = ['Cy'];
}

const count = 1;
const names = ['Ana'];
change(count, names);
console.log(count, names);
```

```output
1 [ 'Ana', 'Bo' ]
```

## passing

JavaScript passes every argument **by value**. For an array or an object, that value is a [reference](/lessons/references), which is why the function can reach the caller's array.

## values

```ts
function repeat(times: number, action: (round: number) => void) {
  for (let round = 1; round <= times; round++) action(round);
}

repeat(2, (round) => console.log(`Round ${round}`));

const shout = (text: string) => text.toUpperCase();
console.log(['oak', 'ash'].map(shout));
```

```output
Round 1
Round 2
[ 'OAK', 'ASH' ]
```

`(text: string) => text.toUpperCase()` is an **arrow function**, a shorter way to write a function. If its body is a single expression, that's what it returns. To return an object, put parentheses around it, as in `(n: number) => ({ size: n })`. Without them, JavaScript takes the `{` for the start of a block of code.

Pass `shout`, not `shout()`. With the parentheses, you call the function yourself, and pass on what it returned.

You also have to know which arguments your function will get. `map` calls it with three: the item, its index and the whole array. If your function has a second parameter, it receives the index, whether that makes sense there or not:

```ts
function shout(word: string, marks = 3): string {
  return word.toUpperCase() + '!'.repeat(marks);
}

console.log(['stop', 'look', 'listen'].map(shout));
console.log(['stop', 'look', 'listen'].map((word) => shout(word)));
```

```output
[ 'STOP', 'LOOK!', 'LISTEN!!' ]
[ 'STOP!!!', 'LOOK!!!', 'LISTEN!!!' ]
```

The first line used the indexes 0, 1 and 2 as the number of exclamation marks. TypeScript didn't object, because an index is a number too. Pass somebody else's function directly only if you know all of its parameters. Otherwise, wrap it in an arrow function, as the second line does.

## outside

```ts
let discount = 10;

function price(cents: number): number {
  return cents - Math.round((cents * discount) / 100);
}

console.log(price(1000));
discount = 50;
console.log(price(1000));
```

```output
900
500
```

## scope

A function keeps access to the variables around it even after the code that declared them has finished. That's called a **closure**, and it has [a lesson of its own](/lessons/closures).

Two differences between the kinds of function matter here:

- **Hoisting.** You can call a function declared with `function` above the line that it's written on. An arrow function in a `const` can't be used until that line has run.
- **`this`.** An arrow function has no [`this`](/lessons/this) of its own, and uses the one from the code around it. That makes it the better choice for callbacks.

## explaining

Answer out loud before you open the points: **a function gets an array from its caller. Which changes does the caller see, and why?**

<details>
<summary>What a good answer covers</summary>

- JavaScript passes the array's reference by value, so both sides refer to the same array.
- The caller sees every change to the array itself, such as a `push` or a `sort`.
- Assigning a new array to the parameter only changes the function's own variable, so the caller doesn't see that.
- To be safe, return a new array and leave the caller's alone.

</details>
