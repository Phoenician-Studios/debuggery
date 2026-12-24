> A **reference** is a value that points to an object. JavaScript variables hold references to arrays and objects, not the arrays and objects themselves, so assigning one to another variable copies only the reference.

Both names then lead to the same array, so a change made through one shows up through the other.

```ts
const planned = ['Mon', 'Wed'];
const shared = planned;
shared.push('Fri');
console.log(planned);
```

```output
[ 'Mon', 'Wed', 'Fri' ]
```

The variable holds a reference, which is a way to find the array, and assigning it copies the reference. Objects, Maps, Sets and dates all work this way. Numbers, strings and booleans don't, because they can't be changed in place.

## The same thing happens with functions

A function receives a reference too. If it changes the array it was given, the caller's array changes.

```ts
function addWeekend(days: string[]): string[] {
  days.push('Sat');
  return days;
}

function withWeekend(days: readonly string[]): string[] {
  return [...days, 'Sat'];
}

const mine = ['Mon'];
withWeekend(mine);
console.log('after withWeekend:', mine);
addWeekend(mine);
console.log('after addWeekend:', mine);
```

```output
after withWeekend: [ 'Mon' ]
after addWeekend: [ 'Mon', 'Sat' ]
```

`readonly string[]` in the second function is a promise about the parameter. TypeScript refuses `days.push(...)` there, so you find out while typing.

Some array methods change the array and some return a new one. It pays to know which is which:

- `push`, `pop`, `shift`, `splice`, `sort` and `reverse` change the array.
- `slice`, `map`, `filter`, `concat`, `toSorted` and `toReversed` leave it alone and return a new one.

## A copy goes one level deep

Spreading an array or object makes a new outer container. Whatever is nested inside is still shared. This is called a **shallow copy**.

```ts
const original = { name: 'Trip', stops: ['Rome'] };
const copy = { ...original };

copy.name = 'Holiday';
copy.stops.push('Paris');
console.log(original);
```

```output
{ name: 'Trip', stops: [ 'Rome', 'Paris' ] }
```

The name is safe because `copy` has its own. The `stops` array was never copied, so both objects lead to the same one. You can copy that level as well, or use `structuredClone`, which copies all the way down and makes a **deep copy**.

```ts
const original = { name: 'Trip', stops: ['Rome'] };
const byHand = { ...original, stops: [...original.stops, 'Paris'] };
const deep = structuredClone(original);
deep.stops.push('Oslo');

console.log(original.stops, byHand.stops, deep.stops);
```

```output
[ 'Rome' ] [ 'Rome', 'Paris' ] [ 'Rome', 'Oslo' ]
```

Copying only the level you're about to change is usually enough, and it's how React expects state to be updated.

## Explain it

Answer out loud before you open the points: **what's the difference between a shallow copy and a deep copy?**

<details>
<summary>What a good answer covers</summary>

- A variable holds a reference to an array or object. Assigning it copies the reference and no data.
- A shallow copy, such as `{ ...item }` or `[...list]`, makes a new outer object. What's nested inside is shared.
- So changing a nested array through the copy changes the original too.
- A deep copy, such as `structuredClone(item)`, copies every level.
- Often it's enough to copy just the levels that you're about to change.

</details>
