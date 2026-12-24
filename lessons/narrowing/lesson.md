> **Narrowing** is how TypeScript works out a more specific type for a value from a check in your code, such as `typeof value === 'string'`.

A type such as `string | null` says a value could be either one. Before you can use it as a string, you have to rule out the `null`.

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

After the first line, `name` can only be a string, so `name.split` is allowed. Take that line out and TypeScript complains before the code ever runs.

`typeof`, `Array.isArray`, `instanceof` and the `in` operator all narrow types in the same way. A check like this is called a **type guard**. You can write your own: a function that returns `value is string` in place of `boolean`.

## Give each case a label

Real data often comes in several shapes. If every shape has a field that says which one it is, checking that field narrows everything else. This is called a discriminated union.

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

Inside `case 'circle'` there's no `width`, and asking for it is an error. You can't mix the shapes up by accident.

## Let the compiler find what you missed

`never` is the type with no possible values. Once every case is handled, that's the type that's left, so you can assign the value to a `never` variable. If a new case is added later, the assignment stops compiling. This is called **exhaustiveness checking**.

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

`@ts-expect-error` is there so this example can run. In your own code, that error is what you want to see.

## Types are gone when the code runs

TypeScript checks your code and then removes the types. `as` is a **type assertion**. It doesn't convert or check anything. It tells the compiler to take your word for it.

```ts
const saved = '{ "volume": "7" }';
const settings = JSON.parse(saved) as { volume: number };
console.log(settings.volume + 1);
```

```output
71
```

The type says number and the value is a string, so `+` joined them. Data from outside your program needs a check that runs, such as `typeof`, `Number(...)` or a library like Zod.

## Explain it

Answer out loud before you open the points: **what is a discriminated union, and how do you make sure that you've handled every case?**

<details>
<summary>What a good answer covers</summary>

- A union of object types that share a field, and the value of that field says which one it is.
- Checking the field, often in a `switch`, narrows the value to one type, so only that type's properties are allowed.
- In the `default` case, assign the value to a variable of type `never`. It compiles only if no case is left.
- Somebody who adds a new case later gets an error at every such place. That's exhaustiveness checking.
- It holds for your own code. Data from outside still needs a check that runs.

</details>
