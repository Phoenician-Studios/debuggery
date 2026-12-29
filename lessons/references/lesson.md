> A **reference** is a value that points to an object. JavaScript variables hold references to arrays and objects, not the arrays and objects themselves, so assigning one to another variable copies only the reference.

This explains a whole family of bugs in which data changes although nobody seems to have touched it. A list on one screen changes when you edit it on another, or a "copy" of the settings turns out to be the settings themselves. It's also why React sometimes doesn't update the page after you've changed something.

In this example, somebody's planned days are assigned to a second variable, and a day is added through that one:

```ts
const planned = ['Mon', 'Wed'];
const shared = planned;
shared.push('Fri');
console.log(planned);
```

```output
[ 'Mon', 'Wed', 'Fri' ]
```

There's only one array, and both names lead to it, which is called **aliasing**. Objects, Maps, Sets and dates all work this way. With numbers, strings and booleans you never notice it, because they can't be changed in place.

## The same happens with functions

When you pass an array to a function, the function receives a reference to it. If it changes the array, it changes the caller's array too. The two functions here do the same job, and only one of them leaves the caller's days alone:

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

`addWeekend` uses `push`, which changes the array. `withWeekend` returns a new one. Its parameter is a `readonly string[]`, which is a promise that you can let TypeScript check: `days.push(...)` wouldn't compile there. Which methods change an array is listed in the lesson on [arrays](/lessons/arrays).

## A copy goes one level deep

If you spread an array or an object, you get a new outer container. Whatever is nested inside is still shared. This is called a **shallow copy**. Here, somebody copies a trip to plan a second one:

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

The new name didn't affect the original, because `copy` has a name of its own. The array of stops was never copied, so Paris appears in both trips.

There are two ways to avoid that. You can copy the nested level as well, or use `structuredClone`, which copies every level and makes a **deep copy**:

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

Copying only the levels that you're about to change is usually enough. It's faster than a deep copy, and it's how React expects you to update state, because the parts that didn't change are still the same objects.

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
