> **Generics** are a language feature that lets a function or a type work with many types without losing track of which one it was given. The type is left open as a **type parameter**, such as the `T` in `Array<T>`, and filled in at each use.

You use generics long before you write any, because arrays, Maps and promises are all generic. You need one of your own when a function works for every type, and the caller should still know which type comes back.

Think of a function that returns the last item of a list. With `unknown[]` as the parameter, it accepts any list. The result is `unknown` too, however, and TypeScript won't let the caller do anything with it. A type parameter connects what goes in with what comes out. It's the name in angle brackets, and you choose it:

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

You write `last(['tea'])`, and TypeScript fills in `string` for `Item`. A type parameter exists to connect two places, so it has to appear at least twice. If it appears only once, it connects nothing, and `unknown` would do.

## Ask for what you use

Inside the function, `Item` could be anything, so you can't use any of its properties. `extends` says what the type must have at least, which is called a **constraint**. This function puts trains in a Map by their id, so it needs items that have one:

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

If the parameter were simply `HasId[]`, this would still run, but TypeScript would have forgotten about `platform`.

## Keys that belong to an object

`keyof` gives you the names of an object's properties as a union, and `Item[Key]`, an indexed access type, is the type of one of those properties. Together, they let a function accept the name of a property and return the right type for it:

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

`years` is a `number[]`. A film has no `director` in this list, and TypeScript says so while you type. Plain JavaScript would have returned a list of `undefined`, as the last line shows. (`@ts-expect-error` lets the example run in spite of the error.)

## Types made from types

You can also derive one type from another, so that the two can't drift apart. TypeScript comes with a set of these, called **utility types**. `Omit` leaves a property out, `Partial` makes all of them optional, and `Record` describes an object with certain keys and one type of value.

A recipe app needs three variants of its recipe: a new one that has no id yet, a set of changes, and a label for each field of the form:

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

If you add a property to `Recipe`, TypeScript reports an error at `labels` until the new property has a label too.

## Where generics don't help

Types are gone when the code runs, so a type parameter can't check anything. `parse<User>(text)` looks as if it did. If all it does is `JSON.parse(text) as User`, it only makes a guess look like a fact. The lesson on [type narrowing](/lessons/narrowing) shows a check that runs.

A generic function is also harder to read than a plain one. If you're adding a third type parameter, two simple functions are probably the better solution.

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
