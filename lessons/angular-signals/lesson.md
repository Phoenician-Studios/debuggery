> A **signal** is a value that keeps track of who reads it, so when it changes, Angular updates only what depends on it.

You read a signal by calling it, and change it with `set` or `update`.

`computed` makes a signal out of other signals. It's **lazy**, which means that it works out its value the first time someone reads it. It's also **memoized**: it remembers the answer until something it read has changed.

```ts
import { computed, signal } from '@angular/core';

const celsius = signal(20);
const fahrenheit = computed(() => {
  console.log('working it out');
  return (celsius() * 9) / 5 + 32;
});

console.log(fahrenheit());
console.log(fahrenheit());
celsius.set(25);
console.log(fahrenheit());
celsius.update((degrees) => degrees + 5);
console.log(fahrenheit());
```

```output
working it out
68
68
working it out
77
working it out
86
```

The second read didn't work anything out. Keep the plain values in `signal` and everything you can derive in `computed`, and nothing can get out of step.

## In a component

A component is a class with a template. Reading a signal in the template is enough for Angular to update the page when it changes.

The examples use `TestBed`, Angular's own testing tool, to create a component without a whole application around it.

```ts
import { Component, computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

@Component({
  selector: 'app-tickets',
  template: `
    <button (click)="add()">Add one</button>
    <p>{{ count() }} tickets, {{ price() }} euros</p>
  `,
})
class Tickets {
  protected readonly count = signal(1);
  protected readonly price = computed(() => this.count() * 12);

  protected add(): void {
    this.count.update((count) => count + 1);
  }
}

const fixture = TestBed.createComponent(Tickets);
const page: HTMLElement = fixture.nativeElement;
await fixture.whenStable();
console.log(page.querySelector('p')?.textContent);

page.querySelector('button')?.click();
await fixture.whenStable();
console.log(page.querySelector('p')?.textContent);
```

```output
1 tickets, 12 euros
2 tickets, 24 euros
```

Older Angular used a library called Zone.js to find out that something might have happened, and then checked every component. New projects don't include it, which is called **zoneless** change detection. A plain field that changes after a request or a timer won't update the page by itself, and a signal will.

## Same object, no change

A signal compares the old and new value with `Object.is`. If you push into an array it holds, it's still the same array.

```ts
import { computed, signal } from '@angular/core';

const names = signal(['Ana']);
const total = computed(() => names().length);
console.log(total());

names().push('Ben');
console.log(total());

names.update((current) => [...current, 'Cleo']);
console.log(total());
```

```output
1
1
3
```

Make a new array or object instead, as you would in React.

## effect is for the outside world

`effect` runs a function when the signals it reads change. Use it to save to `localStorage`, draw on a canvas or write a log line. If you're about to set another signal in one, you probably want `computed`. For a value that is derived but that people can also edit, there's `linkedSignal`.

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
