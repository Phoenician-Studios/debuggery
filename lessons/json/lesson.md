> **JSON** is a text format for data. Turning a value into JSON is called **serialization**, and turning the text back into a value is **deserialization**. JavaScript does the first with `JSON.stringify` and the second with `JSON.parse`.

A server and a browser can only send each other text or bytes, and storage such as `localStorage` only keeps text. So nearly everything that an application loads or saves goes through JSON. That works without problems for simple data. The bugs come from everything that JavaScript has and JSON doesn't, because most of it is lost without an error.

JSON knows six kinds of value: objects, arrays, strings, numbers, booleans and `null`. This trip contains several others:

```ts
const trip = {
  city: 'Lyon',
  leaves: new Date('2026-05-01T09:30:00Z'),
  hotel: undefined,
  budget: NaN,
  seats: new Map([['Ana', '12A']]),
  visited: new Set(['museum']),
};
console.log(JSON.stringify(trip, null, 2));
```

```output
{
  "city": "Lyon",
  "leaves": "2026-05-01T09:30:00.000Z",
  "budget": null,
  "seats": {},
  "visited": {}
}
```

The hotel is gone, the budget has become `null`, and the seats and the museum have disappeared. These are the rules:

| Value                   | What ends up in the text           |
| ----------------------- | ---------------------------------- |
| `Date`                  | A string                           |
| `undefined`, a function | Nothing, or `null` inside an array |
| `NaN`, `Infinity`       | `null`                             |
| `Map`, `Set`            | `{}`, without the contents         |
| `bigint`, or a cycle    | It throws a `TypeError`            |

An object has a **cycle**, also called a circular reference, when it refers to itself, directly or through others.

This is also why `JSON.parse(JSON.stringify(value))` isn't a safe way to copy an object, although you'll see it in a lot of code. Use `structuredClone`, which keeps dates, Maps, Sets and cycles, and throws an error for a function.

## Saving a Map

`JSON.stringify` reads an object's properties, and a Map doesn't keep its entries there. Convert it to something that JSON has, such as an array of pairs, and convert it back when you read it:

```ts
const seats = new Map([
  ['Ana', '12A'],
  ['Ben', '12B'],
]);

const text = JSON.stringify([...seats]);
console.log(text);

const again = new Map<string, string>(JSON.parse(text));
console.log(again.get('Ben'));
```

```output
[["Ana","12A"],["Ben","12B"]]
12B
```

`Object.fromEntries(seats)` gives you an object instead, which is easier to read in the text. Its keys become strings, so the number 1 and the string `'1'` end up as one key.

Whatever you save, test the whole round trip: write the value, read it back and compare the two. A test that only looks at the writing half can't notice that something is missing.

## A date comes back as a string

`JSON.parse` can't know that a string used to be a date. TypeScript can't know it either, and believes whatever type you claim. Here, the text is read as a `Trip`, whose `leaves` should be a `Date`:

```ts
interface Trip {
  city: string;
  leaves: Date;
}

const saved = `{
  "city": "Lyon",
  "leaves": "2026-05-01T09:30:00.000Z"
}`;
const trip = JSON.parse(saved) as Trip;
console.log(typeof trip.leaves);

const fixed: Trip = { ...trip, leaves: new Date(trip.leaves) };
console.log(fixed.leaves.getUTCFullYear());
```

```output
string
2026
```

`trip.leaves.getTime()` would compile, and then fail when it runs. So treat parsed data as `unknown` until you've [checked it](/lessons/narrowing), with your own code or with a library such as Zod.

## Text that isn't JSON

`JSON.parse` throws a `SyntaxError` for text that isn't valid JSON. If the message mentions an unexpected `<`, the server has probably sent an error page in HTML. JSON is also stricter than JavaScript. It requires double quotes, and it allows neither comments nor a comma after the last item.

## Explain it

Answer out loud before you open the points: **why isn't `JSON.parse(JSON.stringify(value))` a safe way to copy an object?**

<details>
<summary>What a good answer covers</summary>

- JSON has fewer kinds of value than JavaScript, and most of the others are lost without an error.
- A `Date` becomes a string, a `Map` or a `Set` becomes `{}`, and `undefined` disappears.
- A `bigint` or a cycle makes it throw.
- `structuredClone` keeps dates, Maps, Sets and cycles. It throws for functions.

</details>
