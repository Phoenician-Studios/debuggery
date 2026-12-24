> **Change detection** is how Angular keeps the page up to date: it checks the values that templates use, and changes the page where one is different.

It runs after something happens, such as a click. To save work, it only looks at components that it has a reason to look at.

Since Angular 22, that's how every component works unless you say otherwise. It used to be an option, called `OnPush`, and you'll see it written out in older code. These are the reasons that count:

- a signal that the template reads has changed
- one of its inputs got a different value
- an event was handled in its template
- someone called `markForCheck()`, which the `async` pipe does for you

A plain field that changes isn't on the list.

The example shows one of each. `TestBed` puts a component on a page without a browser, and `whenStable` waits until Angular has finished rendering.

```ts
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

const later: (() => void)[] = [];

@Component({
  selector: 'app-oven',
  template: `<p>field: {{ plain }}, signal: {{ degrees() }}</p>
    <button (click)="look()">Look</button>`,
})
class Oven {
  protected plain = 20;
  protected readonly degrees = signal(20);

  constructor() {
    // Stands in for a timer or a request that finishes later.
    later.push(() => (this.plain = 180));
    later.push(() => this.degrees.set(200));
  }

  protected look(): void {}
}

const fixture = TestBed.createComponent(Oven);
const page: HTMLElement = fixture.nativeElement;
const show = async (when: string) => {
  await fixture.whenStable();
  console.log(`${when}: ${page.querySelector('p')?.textContent}`);
};
await show('at first');
later[0]?.();
await show('after the field changed');
later[1]?.();
await show('after the signal changed');
```

```output
at first: field: 20, signal: 20
after the field changed: field: 20, signal: 20
after the signal changed: field: 180, signal: 200
```

The field had been 180 for a while. The page only showed it when the signal gave Angular a reason to look. This is how these bugs feel in practice: the number is right as soon as you click anywhere. Keep what the template shows in signals, and it can't happen.

## The same object is no change

An input counts as changed when it's a different object. If the parent changes something inside the object it passed, the child isn't told.

```ts
import { Component, input, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

interface Crew {
  names: readonly string[];
}

@Component({ selector: 'app-crew', template: `{{ crew().names.join(', ') }}` })
class CrewList {
  readonly crew = input.required<Crew>();
}

@Component({ selector: 'app-ship', imports: [CrewList], template: `<app-crew [crew]="crew()" />` })
class Ship {
  readonly crew = signal<{ names: string[] }>({ names: ['Ada'] });
}

const fixture = TestBed.createComponent(Ship);
const ship = fixture.componentInstance;
const show = async () => {
  await fixture.whenStable();
  console.log(fixture.nativeElement.textContent);
};
await show();

ship.crew().names.push('Bo');
await show();

ship.crew.update((crew) => ({ names: [...crew.names, 'Cy'] }));
await show();
```

```output
Ada
Ada
Ada, Bo, Cy
```

Bo was there all along and appeared together with Cy. Make a new object, and mark the types `readonly`, so the compiler stops you from doing it the other way.

## Changing a value while the page is drawn

`ExpressionChangedAfterItHasBeenCheckedError` means that a value was used on the page and then changed during the same round. In development Angular looks twice, and complains if the second answer differs. The cause is usually a child that changes something of its parent's while it's being created, or a method in a template that returns a new object or the time.

Don't hide it with `setTimeout`. Ask who owns the value. Most of the time it should be a `computed`.

## Where does the time go?

Every method in a template runs each time its component is looked at, so `{{ total() }}` should be a `computed` and not a loop. When something is slow, record it with the Angular tab in Chrome's performance panel before you change anything.

## Explain it

Answer out loud before you open the points: **your data changed, but the page didn't. Why?**

<details>
<summary>What a good answer covers</summary>

- Angular only looks at a component when it has a reason: a signal it reads changed, an input got a different value, or an event was handled in it.
- Changing a plain field from a timer or a request is none of these.
- Changing something inside an object isn't either, because the object is still the same one.
- Keep what the template shows in signals, and replace objects instead of changing them.
- This behavior is called `OnPush`. It's the default since Angular 22.

</details>
