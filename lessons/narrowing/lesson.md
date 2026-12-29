> **Narrowing** is the process by which TypeScript refines a value's type to a more specific one, from a check in your code, such as `typeof value === 'string'`.

Many values can be one of several things. A name may be missing, a request may have failed, an event may be a click or a key press. TypeScript writes that as a **union**, such as `string | null`, and only lets you do what's safe for every member of it. To do more, you first check which one you have, and TypeScript follows your checks line by line.

This function turns a name into initials. Not everybody has entered a name:

```ts
function initials(name: string | null): string {
  if (name === null) return '?';
  return name
    .split(' ')
    .map((word) => word.charAt(0))
    .join('');
}

console.log(initials('Ana Moreno'), initials(null));
```

```output
AM ?
```

After the first line, `name` can only be a string, so `name.split` is allowed. If you take that line out, TypeScript reports an error before the code has ever run.

A check that narrows a type is called a **type guard**. `typeof`, `Array.isArray`, `instanceof` and the `in` operator all work this way.

## Give each case a label

Real data often comes in several shapes. Give each shape a property that says which one it is, and a check of that property narrows everything else. This is called a **discriminated union**. In a drawing program, for example, a circle has a radius, and a box has a width and a height:

```ts
type Shape = { kind: 'circle'; radius: number } | { kind: 'box'; width: number; height: number };

function area(shape: Shape): number {
  switch (shape.kind) {
    case 'circle':
      return Math.PI * shape.radius ** 2;
    case 'box':
      return shape.width * shape.height;
  }
}

console.log(area({ kind: 'box', width: 3, height: 4 }));
console.log(area({ kind: 'circle', radius: 1 }).toFixed(2));
```

```output
12
3.14
```

Inside `case 'circle'`, there's no `width`, and asking for it is an error, so you can't mix the shapes up by accident. The alternative would be a single type in which every property is optional, and then each piece of code has to guess which of them belong together.

## Let the compiler find what you missed

One day, somebody adds a third shape, or another status for an order. Every `switch` in the program should then handle it, and TypeScript can find the ones that don't.

It uses the type `never`, which has no possible values. Once you've handled every case, `never` is the type that's left, so the value can be assigned to a variable of that type. If a case is missing, the assignment doesn't compile. This is called **exhaustiveness checking**:

```ts
type Light = 'red' | 'amber' | 'green';

function action(light: Light): string {
  if (light === 'red') return 'stop';
  if (light === 'green') return 'go';
  // @ts-expect-error 'amber' is still possible here, and never can't hold it.
  const unhandled: never = light;
  return `no rule for ${unhandled}`;
}

console.log(action('amber'));
```

```output
no rule for amber
```

The comment `@ts-expect-error` is only there so that this example can run. In your own code, that error is what you want to see. In a `switch`, the assignment goes into the `default` case.

## Data from outside

Narrowing only works on types that are true to begin with. Data from a server or a file has whatever shape it has, and `as` doesn't check it. `as` is a **type assertion**, which tells the compiler to take your word for it. You need a check that runs instead, and you can write it as a type guard of your own. That's a function whose return type is `value is Settings`, called a **type predicate**, where you'd otherwise write `boolean`:

```ts
interface Settings {
  volume: number;
}

function isSettings(value: unknown): value is Settings {
  return (
    typeof value === 'object' &&
    value !== null &&
    'volume' in value &&
    typeof value.volume === 'number'
  );
}

for (const text of ['{ "volume": 7 }', '{ "volume": "7" }']) {
  const saved: unknown = JSON.parse(text);
  console.log(isSettings(saved) ? saved.volume + 1 : 'not the settings we expected');
}
```

```output
8
not the settings we expected
```

In the second one, the volume is a string. With `as Settings`, the program would have calculated `'7' + 1` and got `'71'`. TypeScript trusts whatever such a function returns, so test it well. For larger data, use a library such as Zod, which creates the check and the type from one description.

## Explain it

Answer out loud before you open the points: **what is a discriminated union, and how do you make sure that you've handled every case?**

<details>
<summary>What a good answer covers</summary>

- A union of object types that share a property, and the value of that property says which one it is.
- Checking the property, often in a `switch`, narrows the value to one type, so only that type's properties are allowed.
- In the `default` case, assign the value to a variable of type `never`. It compiles only if no case is left.
- Somebody who adds a new case later gets an error at every such place. That's exhaustiveness checking.
- It holds for your own code. Data from outside still needs a check that runs.

</details>
