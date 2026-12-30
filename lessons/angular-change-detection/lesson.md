> **Change detection** is the process by which Angular keeps the page up to date. It checks the values that templates use, and changes the page where one is different.

Checking every component after every click or request would be slow in a large application. So Angular skips the ones that it has no reason to check, and since version 22 that's the default for every component. In older code, you'll see it as an option called `OnPush`.

The drawback is a kind of bug that's hard to understand at first. The data is right, the page shows the old value, and there's no error. To find these bugs, you need to know what Angular accepts as a reason:

- A signal that the template reads has changed.
- One of the component's inputs has a different value.
- An event was handled in its template.
- Someone called `markForCheck()`, which the `async` pipe does for you.

A plain field that changes isn't on the list. A bakery shows the temperature of its oven on a screen. The oven gets 40 degrees hotter every second, and a button turns on the light inside:

```ts oven-page.ts
import { Component, DestroyRef, inject, signal } from '@angular/core';

@Component({
  selector: 'app-oven-page',
  template: `
    <p>Oven: {{ degrees }} °C</p>
    <p>Light: {{ isLightOn() ? 'on' : 'off' }}</p>
    <button (click)="turnOnLight()">Turn on the light</button>
  `,
})
export class OvenPage {
  protected degrees = 20;
  protected readonly isLightOn = signal(false);

  constructor() {
    const timer = setInterval(() => (this.degrees += 40), 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  protected turnOnLight(): void {
    this.isLightOn.set(true);
  }
}
```

```ts hidden
import { open } from '../page';
import { OvenPage } from './oven-page';

const page = await open(OvenPage);
await page.wait(3000);
await page.click('Turn on the light');
```

```output
Open the page
  Page:
    Oven: 20 °C
    Light: off
    [Turn on the light]
Wait 3000 ms
  Page: (no change)
Click "Turn on the light"
  Page:
    Oven: 140 °C
    Light: on
```

After three seconds the oven is at 140 °C, but the screen still says 20. The new temperature appears together with the light, because the click gave Angular a reason to check this component. That's typical of these bugs: the page is right as soon as you click anything, so the problem is gone before you can look at it.

Keep what the template shows in signals, and every change is a reason:

```diff oven-page.ts
-    <p>Oven: {{ degrees }} °C</p>
+    <p>Oven: {{ degrees() }} °C</p>
@@
-  protected degrees = 20;
+  protected readonly degrees = signal(20);
@@
-    const timer = setInterval(() => (this.degrees += 40), 1000);
+    const timer = setInterval(() => this.degrees.update((degrees) => degrees + 40), 1000);
```

```output
Open the page
  Page:
    Oven: 20 °C
    Light: off
    [Turn on the light]
Wait 3000 ms
  Page:
    Oven: 140 °C
    Light: off
Click "Turn on the light"
  Page:
    Oven: 140 °C
    Light: on
```

## The same object isn't a change

Angular compares the new value of an input with the old one. For an object or an array, as with a [signal](/lessons/angular-signals), it only asks whether it's the same one, and doesn't look inside. A team orders lunch together. `LunchPage` holds the order, and `OrderSummary` lists it:

```ts order-summary.ts
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-order-summary',
  template: `<p>Order: {{ dishes().join(', ') }}</p>`,
})
export class OrderSummary {
  readonly dishes = input.required<readonly string[]>();
}
```

```ts lunch-page.ts
import { Component, signal } from '@angular/core';
import { OrderSummary } from './order-summary';

@Component({
  selector: 'app-lunch-page',
  imports: [OrderSummary],
  template: `
    <p>Dishes: {{ dishes().length }}</p>
    <app-order-summary [dishes]="dishes()" />
    <button (click)="addSalad()">Add a salad</button>
  `,
})
export class LunchPage {
  protected readonly dishes = signal(['Soup']);

  protected addSalad(): void {
    this.dishes().push('Salad');
  }
}
```

```ts hidden
import { open } from '../page';
import { LunchPage } from './lunch-page';

const page = await open(LunchPage);
await page.click('Add a salad');
```

```output
Open the page
  Page:
    Dishes: 1
    Order: Soup
    [Add a salad]
Click "Add a salad"
  Page:
    Dishes: 2
    Order: Soup
```

The page counts two dishes and lists one. The click was handled in the template of `LunchPage`, so Angular checked that component. `OrderSummary` got the same array as before, and was skipped. Give it a new array, and make the type `readonly`, so that the compiler refuses `push` from now on:

```diff lunch-page.ts
-  protected readonly dishes = signal(['Soup']);
+  protected readonly dishes = signal<readonly string[]>(['Soup']);
@@
-    this.dishes().push('Salad');
+    this.dishes.update((dishes) => [...dishes, 'Salad']);
```

```output
Open the page
  Page:
    Dishes: 1
    Order: Soup
    [Add a salad]
Click "Add a salad"
  Page:
    Dishes: 2
    Order: Soup, Salad
```

## Changed after it was checked

`ExpressionChangedAfterItHasBeenCheckedError` means that Angular put a value on the page, and the value changed while the rest of the page was still being checked. During development, Angular checks everything a second time to find this. In production you'd see no error, only an old value.

There are two common causes. A child changes something in its parent while the child is being created, after the parent's part of the page is done. Or a template calls a method that returns something else each time, such as a new object or the current time.

Moving the change into a `setTimeout` makes the error go away, but the page is then rendered twice, with the wrong value first. Look for the component that should own the value instead. Often the value can be a `computed`, and then nobody has to set it at all.

## When checking is slow

A method in a template runs each time its component is checked. If `{{ total() }}` adds up a thousand prices, every click in that component does it again. Make `total` a `computed`, and it's calculated again only when a price has changed.

Before you change anything else, find out where the time goes. Run `ng.enableProfiling()` in the browser's console while you're in development mode, and Angular adds its own track to the performance panel of Chrome. It shows how long each component took.

## Explain it

Answer out loud before you open the points: **your data changed, but the page didn't. Why?**

<details>
<summary>What a good answer covers</summary>

- Angular checks a component only when it has a reason: a signal in the template changed, an input got a different value, or an event was handled there.
- A plain field that a timer or a request changes isn't one of them.
- Neither is a change inside an object, because the object is still the same one.
- The remedy is to keep what the template shows in signals, and to replace objects instead of changing them.
- This is called `OnPush`, and has been the default since Angular 22.

</details>
