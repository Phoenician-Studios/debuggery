> A **resource** is Angular's way to load data into signals. It holds the value, the error and whether it's still loading, and it loads again when the signals it depends on change.

Doing that by hand takes a signal for each, and code that ignores answers to old questions. With `resource`, you say what the request depends on and how to load it.

```ts
import { Component, resource, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

// Stands in for a server whose answers we send by hand.
const answer = new Map<number, (title: string) => void>();
function fetchBook(id: number, signal: AbortSignal): Promise<string> {
  signal.addEventListener('abort', () => console.log(`  (book ${id} cancelled)`));
  return new Promise((resolve) => answer.set(id, resolve));
}

@Component({
  selector: 'app-book',
  template: `
    @if (book.isLoading()) {
      Loading
    } @else if (book.error()) {
      Something went wrong
    } @else {
      {{ book.value() }}
    }
  `,
})
class Book {
  readonly id = signal(1);
  protected readonly book = resource({
    params: () => this.id(),
    loader: ({ params, abortSignal }) => fetchBook(params, abortSignal),
  });
}

const fixture = TestBed.createComponent(Book);
const turn = () => new Promise((resolve) => setTimeout(resolve));
const show = async () => {
  await turn();
  fixture.detectChanges();
  console.log(fixture.nativeElement.textContent.trim());
};
fixture.detectChanges();
await show();

fixture.componentInstance.id.set(2);
await show();

answer.get(1)?.('The first book');
await show();
answer.get(2)?.('The second book');
await show();
```

```output
Loading
  (book 1 cancelled)
Loading
Loading
The second book
```

When the id changed, the first request was cancelled. Its answer came anyway, and was ignored. Pass the `abortSignal` on to `fetch`, so the browser stops the download too.

If `params` returns `undefined`, nothing is loaded. That's how you wait until somebody has picked something.

Read `error()` before `value()`. When loading has failed, `value()` throws. In a `computed`, ask `hasValue()` first.

## httpResource

For a request to your own API, `httpResource` is shorter and goes through `HttpClient`, so anything you've set up there for every request, such as adding a login token, still works: `httpResource<Book>(() => '/api/books/' + this.id())`.

The type in the angle brackets is a promise you make, and nobody checks it. Describe the shape with a library such as Zod, pass `{ parse: bookSchema.parse }`, and an answer with the wrong shape becomes an error here, and not a strange bug three screens further on.

## Only for reading

A resource cancels a request when it's no longer needed. For loading that's right. For saving it's a disaster, because the save may be cut off half way. Save with a plain method in a service, and then ask the resource to load again.

```ts
import { Component, inject, Injectable, resource } from '@angular/core';
import { TestBed } from '@angular/core/testing';

@Injectable({ providedIn: 'root' })
class NotesApi {
  private readonly notes = ['Buy bread'];

  async list(): Promise<readonly string[]> {
    return [...this.notes];
  }

  async add(note: string): Promise<void> {
    this.notes.push(note);
  }
}

@Component({ selector: 'app-notes', template: `{{ notes.value().join(', ') }}` })
class Notes {
  private readonly api = inject(NotesApi);
  protected readonly notes = resource({
    loader: () => this.api.list(),
    defaultValue: [],
  });

  async add(note: string): Promise<void> {
    await this.api.add(note);
    this.notes.reload();
  }
}

const fixture = TestBed.createComponent(Notes);
await fixture.whenStable();
console.log(fixture.nativeElement.textContent);
await fixture.componentInstance.add('Call Mia');
await fixture.whenStable();
console.log(fixture.nativeElement.textContent);
```

```output
Buy bread
Buy bread, Call Mia
```

## Where RxJS still fits

For search as you type, or for a server that keeps sending, use an RxJS observable. `rxResource` takes one as its loader, so you get the waiting from RxJS and the states from the resource.
