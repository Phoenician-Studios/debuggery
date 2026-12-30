> A **signal** is a value that keeps track of who reads it. When it changes, Angular updates only what depends on it.

An application holds many values that depend on each other: the number of tickets, their price, the text on the button. If each of them is stored separately, every handler has to remember which others to update, and sooner or later one is forgotten. With signals, you store the few values that can change on their own, and write down how the rest is derived from them. Angular keeps track of the dependencies.

A museum sells tickets on its website. Visitors choose how many they need, and see the price:

```ts tickets.ts
import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-tickets',
  template: `
    <p>Tickets: {{ count() }}, price: €{{ price() }}</p>
    <button (click)="add()">Add a ticket</button>
  `,
})
export class Tickets {
  protected readonly count = signal(1);
  protected readonly price = computed(() => this.count() * 12);

  protected add(): void {
    this.count.update((count) => count + 1);
  }
}
```

```ts hidden
import { open } from '../page';
import { Tickets } from './tickets';

const page = await open(Tickets);
await page.click('Add a ticket');
```

```output
Open the page
  Page:
    Tickets: 1, price: €12
    [Add a ticket]
Click "Add a ticket"
  Page: Tickets: 2, price: €24
```

You read a signal by calling it, as in `count()`. A `signal` is changed with `set`, or with `update` when the new value depends on the old one. A `computed` can't be set. It calculates its value from the signals it reads, and Angular finds out which ones those are by running it.

Reading a signal in the template is enough for the page to follow it. Angular used to rely on a library called Zone.js instead, which reported that something might have happened, and then checked the components. New projects leave it out, and this is called **zoneless** change detection. A plain field that changes after a request or a timer doesn't update the page anymore, but a signal does.

## When a computed runs

A `computed` is **lazy**, which means that it only runs when somebody reads it. It's also **memoized**: it keeps its result until one of the signals that it read has changed. This example logs every calculation:

```ts
import { computed, signal } from '@angular/core';

const nights = signal(2);
const price = computed(() => {
  console.log('(calculating)');
  return nights() * 90;
});

console.log('Nothing has been read yet');
console.log('First read:', price());
console.log('Second read:', price());
nights.set(3);
console.log('After the change:', price());
```

```output
Nothing has been read yet
(calculating)
First read: 180
Second read: 180
(calculating)
After the change: 270
```

The second read reused the result. That's why you can read a `computed` in several places of a template without doing the work again, which isn't true for an ordinary method.

## The same array is no change

A signal compares its old and new value with `Object.is`. If you change an array or an object that it holds, it's still the same one, so nobody who depends on the signal is told.

A school keeps a list of the children who come on a trip:

```ts trip-list.ts
import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-trip-list',
  template: `
    <p>{{ names().join(', ') }}</p>
    <p>Bus seats: {{ seats() }}</p>
    <button (click)="addBen()">Add Ben</button>
  `,
})
export class TripList {
  protected readonly names = signal(['Ana']);
  protected readonly seats = computed(() => this.names().length);

  protected addBen(): void {
    this.names().push('Ben');
  }
}
```

```ts hidden
import { open } from '../page';
import { TripList } from './trip-list';

const page = await open(TripList);
await page.click('Add Ben');
```

```output
Open the page
  Page:
    Ana
    Bus seats: 1
    [Add Ben]
Click "Add Ben"
  Page:
    Ana, Ben
    Bus seats: 1
```

Ben is on the list, and there's no seat for him. The click made Angular check this component again, so the first line shows the changed array. `seats` still has its old result, because for the signal nothing has changed. Put a new array into it instead:

```diff trip-list.ts
-    this.names().push('Ben');
+    this.names.update((names) => [...names, 'Ben']);
```

```output
Open the page
  Page:
    Ana
    Bus seats: 1
    [Add Ben]
Click "Add Ben"
  Page:
    Ana, Ben
    Bus seats: 2
```

A type such as `signal<readonly string[]>(['Ana'])` helps, because TypeScript then refuses the `push`.

## An effect is for the world outside

`effect` runs a function, and runs it again when a signal that it read has changed. Use it for things that Angular doesn't render, such as saving to `localStorage`, drawing on a canvas or sending a log.

If you're about to set another signal in an effect, you probably want a `computed`. An effect runs later, so for a moment the two values don't fit together, and a chain of effects that set signals is hard to follow. When a value is derived but people can also change it, such as a selection that resets when the list changes, use `linkedSignal`.

## Explain it

Answer out loud before you open the points: **what's the difference between a signal, a `computed` and an `effect`?**

<details>
<summary>What a good answer covers</summary>

- A signal holds a value. You read it by calling it and change it with `set` or `update`.
- A `computed` derives a value from other signals. It's read-only, lazy and memoized.
- An `effect` runs a function when a signal it reads changes. It's for things outside Angular, such as `localStorage`.
- All of them find out what they depend on by noticing which signals are read.
- Setting a signal in an effect to derive a value is a sign that you want `computed`.

</details>
