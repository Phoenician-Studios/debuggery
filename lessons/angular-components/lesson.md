> An **input** is a value that a parent component passes down to its child. An **output** is an event that the child sends up to its parent.

A component that only uses those two can be used anywhere, because it knows nothing about its parent.

```ts
import { Component, input, output, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

@Component({
  selector: 'app-stars',
  template: `
    @for (star of [1, 2, 3]; track star) {
      <button (click)="rated.emit(star)">{{ star <= value() ? '★' : '☆' }}</button>
    }
  `,
})
class Stars {
  readonly value = input.required<number>();
  readonly rated = output<number>();
}

@Component({
  selector: 'app-film',
  imports: [Stars],
  template: `<app-stars [value]="rating()" (rated)="rating.set($event)" />`,
})
class Film {
  protected readonly rating = signal(1);
}

const fixture = TestBed.createComponent(Film);
const page: HTMLElement = fixture.nativeElement;
await fixture.whenStable();
console.log(page.textContent?.replaceAll(/\s/g, ''));

page.querySelectorAll('button')[2]?.click();
await fixture.whenStable();
console.log(page.textContent?.replaceAll(/\s/g, ''));
```

```output
★☆☆
★★★
```

- `[value]="rating()"` sets an input. The square brackets mean "this is an expression", and it's called **property binding**. Without them you'd pass the text itself.
- `(rated)="..."` listens to an output, the same way you listen to a click. That's **event binding**.
- An input is a signal the component can read and not set. `Stars` asks for a change, and `Film` decides.
- `imports` lists the components the template uses. A component that does this itself is **standalone**, which is the default. In older code you'll see it done in an `NgModule`.

When a child really should change the value, as a text box does, `model()` is an input and an output in one, and the parent writes `[(value)]="rating"`. This is **two-way binding**.

## if, for and nothing to show

```ts
import { Component, input } from '@angular/core';
import { TestBed } from '@angular/core/testing';

interface Task {
  id: number;
  title: string;
  isDone: boolean;
}

@Component({
  selector: 'app-tasks',
  template: `
    @for (task of tasks(); track task.id) {
      <li>
        {{ $index + 1 }}. {{ task.title }}
        @if (task.isDone) {
          (done)
        }
      </li>
    } @empty {
      <p>Nothing to do</p>
    }
  `,
})
class Tasks {
  readonly tasks = input<readonly Task[]>([]);
}

const fixture = TestBed.createComponent(Tasks);
const page: HTMLElement = fixture.nativeElement;
const lines = () =>
  [...page.children].map((line) => line.textContent?.replaceAll(/\s+/g, ' ').trim());

await fixture.whenStable();
console.log(lines());

fixture.componentRef.setInput('tasks', [
  { id: 7, title: 'Water the plants', isDone: true },
  { id: 9, title: 'Call the dentist', isDone: false },
]);
await fixture.whenStable();
console.log(lines());
```

```output
[ 'Nothing to do' ]
[ '1. Water the plants (done)', '2. Call the dentist' ]
```

`track` does the job of React's `key`. Use an id. With `$index`, a new row at the top makes every row below it change its content, and whatever someone typed into a row stays at the old position.

## Putting content inside

A component can leave a gap for its parent to fill, with `<ng-content />` in its template. This is called **content projection**. Cards, dialogs and page layouts work this way. The parent writes `<app-card><p>Hello</p></app-card>`, and the card decides where the paragraph goes.

## A few habits

- Don't call a slow method in a template. It runs on every check. Use `computed`.
- Inputs aren't set yet when the constructor runs. Read them in a `computed`, an `effect` or `ngOnInit`.
- Keep `fetch` and business rules out of components. They belong in a service, which is the next lesson.
