> An **input** is a value that a parent component passes down to its child. An **output** is an event that the child sends up to its parent.

Inputs and outputs are the only things that a parent and a child have to know about each other. The child doesn't care where a value comes from or what happens after a click, so you can use it on another page, and test it without the rest of the application.

What takes some practice is deciding who owns a value. A child may read an input, but it can't change it. When something should change, the child asks, and the parent decides.

A recipe site lets its readers choose for how many people they cook. The picker has the buttons, and the recipe calculates the amount of flour:

```ts servings-picker.ts
import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-servings-picker',
  template: `
    <button (click)="picked.emit(servings() - 1)" [disabled]="servings() === 1">Fewer</button>
    <button (click)="picked.emit(servings() + 1)">More</button>
  `,
})
export class ServingsPicker {
  readonly servings = input.required<number>();
  readonly picked = output<number>();
}
```

```ts recipe.ts
import { Component, signal } from '@angular/core';
import { ServingsPicker } from './servings-picker';

@Component({
  selector: 'app-recipe',
  imports: [ServingsPicker],
  template: `
    <p>Pancakes for {{ servings() }}: {{ servings() * 75 }} g of flour</p>
    <app-servings-picker [servings]="servings()" (picked)="servings.set($event)" />
  `,
})
export class Recipe {
  protected readonly servings = signal(2);
}
```

```ts hidden
import { open } from '../page';
import { Recipe } from './recipe';

const page = await open(Recipe);
await page.click('More');
```

```output
Open the page
  Page:
    Pancakes for 2: 150 g of flour
    [Fewer] [More]
Click "More"
  Page: Pancakes for 3: 225 g of flour
```

- `[servings]="servings()"` sets an input. The square brackets say that the text between the quotes is an expression, and this is called **property binding**. Without them, you'd pass the text itself.
- `(picked)="servings.set($event)"` listens to an output, in the same way as `(click)` listens to a click. That's **event binding**, and `$event` is the value that the child sent.
- An input is a signal that the component can only read. `required` makes the compiler report a parent that forgets it.
- `imports` lists the components that the template uses. A component that does this itself is called **standalone**, which is the default. Older code lists them in an `NgModule`.

Sometimes a child exists to change a value, as a date picker does. Then `model()` is an input and an output in one, and the parent writes `[(date)]="arrival"`. This is called **two-way binding**.

## Conditions and lists

Templates have blocks for the decisions that you'd write with `if` and `for` in code. An animal shelter keeps a list of the dogs that still need a walk:

```ts walk-list.ts
import { Component, signal } from '@angular/core';

interface Dog {
  id: number;
  name: string;
  isPuppy: boolean;
}

@Component({
  selector: 'app-walk-list',
  template: `
    @for (dog of dogs(); track dog.id) {
      <p>
        {{ dog.name }}
        @if (dog.isPuppy) {
          (a short one)
        }
        <button (click)="finish(dog)">{{ dog.name }} is back</button>
      </p>
    } @empty {
      <p>All the dogs have been out</p>
    }
  `,
})
export class WalkList {
  protected readonly dogs = signal<readonly Dog[]>([
    { id: 4, name: 'Milo', isPuppy: true },
    { id: 7, name: 'Luna', isPuppy: false },
  ]);

  protected finish(walked: Dog): void {
    this.dogs.update((dogs) => dogs.filter((dog) => dog.id !== walked.id));
  }
}
```

```ts hidden
import { open } from '../page';
import { WalkList } from './walk-list';

const page = await open(WalkList);
await page.click('Milo is back');
await page.click('Luna is back');
```

```output
Open the page
  Page:
    Milo (a short one) [Milo is back]
    Luna [Luna is back]
Click "Milo is back"
  Page: Luna [Luna is back]
Click "Luna is back"
  Page: All the dogs have been out
```

`track` tells Angular which item is which when the list changes, like `key` in React. Use an id from the data. If you track `$index`, the item's index in the list, then removing the first row makes Angular reuse its elements for the next item, and whatever somebody typed into that row ends up next to the wrong one.

`@empty` shows something when the list has no items. Without it, people see a blank space and wonder whether the page is broken.

## Content from the parent

A card or a dialog has a frame that's always the same, and content that's always different. The component leaves a gap for the content with `<ng-content />` in its template, and the parent fills it: `<app-card><p>Closed on Monday</p></app-card>`. This is called **content projection**.

## Habits that prevent trouble

- **Don't call a slow method in a template.** Angular runs it every time it checks the component. A `computed` keeps its result.
- **Don't read an input in the constructor.** Angular sets the inputs after it has created the component, so a required one throws an error there. Read it in a `computed`, in an `effect` or in `ngOnInit`.
- **Keep requests and business rules out of components.** They're easier to test and to share in a [service](/lessons/angular-services).

## Explain it

Answer out loud before you open the points: **how do a parent and a child component exchange data in Angular?**

<details>
<summary>What a good answer covers</summary>

- The parent passes a value down through an input. The child can read it, but not change it.
- The child sends an event up through an output, and the parent decides what happens.
- In the parent's template, square brackets set an input, which is property binding. Parentheses listen to an output, which is event binding.
- When a child exists to change a value, such as a date picker, `model()` is an input and an output in one. The parent uses two-way binding, `[(date)]`.
- The child doesn't know where the value comes from, so you can use it on another page and test it alone.

</details>
