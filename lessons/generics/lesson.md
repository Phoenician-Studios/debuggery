> **Generics** let a function or type work with many types without losing track of which one it was given. The type is left open as a type parameter, such as the `T` in `Array<T>`, and filled in at each use.

Say you want a function that returns the last item of a list. If you say that it takes `unknown[]`, any list will do, but what you get back is `unknown` too, and TypeScript won't let you do anything with it. A type parameter connects what goes in with what comes out. It's the name in angle brackets, and you choose it.

```ts
function last<Item>(items: readonly Item[]): Item | undefined {
  return items[items.length - 1];
}

const word = last(['tea', 'coffee']);
const amount = last([3, 5]);
console.log(word?.toUpperCase(), amount?.toFixed(2));
```

```output
COFFEE 5.00
```

You write `last(['tea'])`, and TypeScript fills in `Item` as `string`. A type parameter is worth having when it appears at least twice, because its job is to connect two places. If it appears once, you don't need it.

## Ask for what you use

Inside the function, `Item` could be anything, so you can't touch its properties. `extends` says what it must have at least, which is called a **constraint**.

```ts
interface HasId {
  id: string;
}

function byId<Item extends HasId>(items: readonly Item[]): Map<string, Item> {
  return new Map(items.map((item) => [item.id, item]));
}

const trains = byId([
  { id: 'ic1', platform: 4 },
  { id: 'rb7', platform: 11 },
]);
console.log(trains.get('rb7')?.platform);
```

```output
11
```

If the parameter were `HasId[]`, this would still run, and TypeScript would have forgotten about `platform`.

## Keys that belong to an object

`keyof` is the union of an object's property names, and `Item[Key]` is the type of that property.

```ts
function pluck<Item, Key extends keyof Item>(items: readonly Item[], key: Key): Item[Key][] {
  return items.map((item) => item[key]);
}

const films = [
  { title: 'Heat', year: 1995 },
  { title: 'Alien', year: 1979 },
];
const years = pluck(films, 'year');
console.log(Math.min(...years));
// @ts-expect-error There's no such property.
console.log(pluck(films, 'director'));
```

```output
1979
[ undefined, undefined ]
```

`years` is a `number[]`. `director` isn't a property of a film, and TypeScript says so while you type. Plain JavaScript gives you a list of `undefined`. (`@ts-expect-error` lets the example run in spite of the error.)

## Types made from types

With the same pieces you can derive one type from another, so they never drift apart. The common ones are built in, and called **utility types**. `Omit` leaves a property out, `Partial` makes them all optional, and `Record` is an object with these keys and that kind of value.

```ts
interface Recipe {
  id: string;
  name: string;
  minutes: number;
}

type NewRecipe = Omit<Recipe, 'id'>;
type RecipeChanges = Partial<NewRecipe>;
type Labels = Record<keyof NewRecipe, string>;

const labels: Labels = { name: 'Name', minutes: 'Time in minutes' };

function change(recipe: Recipe, changes: RecipeChanges): Recipe {
  return { ...recipe, ...changes };
}

console.log(change({ id: 'r1', name: 'Soup', minutes: 40 }, { minutes: 25 }), labels.name);
```

```output
{ id: 'r1', name: 'Soup', minutes: 25 } Name
```

Add a field to `Recipe`, and TypeScript points at `labels` until it has one too.

## Two things to know

- **Types are gone when the code runs.** `parse<User>(text)` checks nothing if all it does is `JSON.parse(text) as User`. It only makes a guess look like a fact. Data from outside needs a real check.
- **A generic isn't always better.** If you're on your third type parameter, two plain functions are probably easier to read.

## Explain it

Answer out loud before you open the points: **when would you make a function generic, and when wouldn't you?**

<details>
<summary>What a good answer covers</summary>

- When two places have to agree on a type, such as a parameter and the result. The type parameter connects them.
- With `unknown` instead, the caller would lose the type.
- A constraint, written with `extends`, says what the type must have at least.
- If the type parameter appears only once, it connects nothing, and you don't need it.
- Types are gone when the code runs, so `parse<User>(text)` doesn't check the data.

</details>
