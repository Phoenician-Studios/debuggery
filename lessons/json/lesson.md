> **JSON** is a text format for data. Turning a value into JSON is called **serialization**, and turning the text back into a value is **deserialization**. JavaScript does the first with `JSON.stringify` and the second with `JSON.parse`.

A server and a browser can only send each other text or bytes, and storage such as `localStorage` only keeps text. So nearly everything you load or save has been through JSON.

JSON knows six kinds of value: objects, arrays, strings, numbers, booleans and `null`. JavaScript has many more, and `JSON.stringify` doesn't warn you about the rest.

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

| Value                   | What ends up in the text           |
| ----------------------- | ---------------------------------- |
| `Date`                  | A string                           |
| `undefined`, a function | Nothing, or `null` inside an array |
| `NaN`, `Infinity`       | `null`                             |
| `Map`, `Set`            | `{}`, without what's in them       |
| `bigint`, or a cycle    | It throws a `TypeError`            |

A cycle is an object that contains itself, directly or through others.

## There and back

The Map lost its entries without an error, because `JSON.stringify` reads an object's properties, and a Map doesn't keep its entries there. Turn it into something JSON has, and turn it back when you read it.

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

`Object.fromEntries(seats)` gives an object instead, which is easier to read in the text. It turns every key into a string.

Whatever you save, test the round trip: write it, read it back, and compare. A test that only looks at the writing half won't notice what's missing.

## A date comes back as a string

`JSON.parse` can't know that a string used to be a date. TypeScript can't know either, and believes whatever type you claim.

```ts
interface Trip {
  city: string;
  leaves: Date;
}

const trip = JSON.parse('{"city":"Lyon","leaves":"2026-05-01T09:30:00.000Z"}') as Trip;
console.log(typeof trip.leaves);

const fixed: Trip = { ...trip, leaves: new Date(trip.leaves) };
console.log(fixed.leaves.getUTCFullYear());
```

```output
string
2026
```

`trip.leaves.getTime()` would compile, and then fail when it runs. So treat parsed data as `unknown` until you've checked it, with your own code or with a library such as Zod.

## Text that isn't JSON

`JSON.parse` throws a `SyntaxError` for text that isn't valid JSON. That often means the server sent an error page in HTML. JSON is also stricter than JavaScript: it needs double quotes, and doesn't allow comments or a comma after the last item.

## Explain it

Answer out loud before you open the points: **why isn't `JSON.parse(JSON.stringify(value))` a safe way to copy an object?**

<details>
<summary>What a good answer covers</summary>

- JSON has fewer kinds of value than JavaScript, and most of the others are lost without an error.
- A `Date` becomes a string, a `Map` or a `Set` becomes `{}`, and `undefined` disappears.
- A `bigint` or a cycle makes it throw.
- `structuredClone` keeps dates, Maps, Sets and cycles. It throws for functions.

</details>
