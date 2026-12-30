> A **resource** is Angular's way to load data into signals. It holds the value, the error and whether it's still loading, and it loads again when the signals it depends on change.

Loading data by hand takes three signals: one for the value, one for the error, and one for whether it's still loading. Each handler has to keep them in step. The hard part comes when a visitor changes their mind. Then two requests are on their way, and the page shows whichever response arrives last, which can be the wrong one.

With `resource`, you say what a request depends on and how to send it. Angular does the rest. A library's website shows a book, and visitors can go to the next one before the first has loaded. `fetchTitle` asks the server for the title, which takes 500 ms for book 1 and 200 ms for book 2:

```ts book-page.ts
import { Component, resource, signal } from '@angular/core';
import { fetchTitle } from './api';

@Component({
  selector: 'app-book-page',
  template: `
    <button (click)="id.set(1)">Book 1</button>
    <button (click)="id.set(2)">Book 2</button>
    @if (title.isLoading()) {
      <p>Loading</p>
    } @else if (title.error()) {
      <p role="alert">The book couldn't be loaded</p>
    } @else {
      <p>{{ title.value() }}</p>
    }
  `,
})
export class BookPage {
  protected readonly id = signal(1);
  protected readonly title = resource({
    params: () => this.id(),
    loader: ({ params: id, abortSignal }) => fetchTitle(id, abortSignal),
  });
}
```

```ts hidden api.ts
import { sent } from '../page';

const books: Record<number, { title: string; ms: number }> = {
  1: { title: 'The Old Lighthouse', ms: 500 },
  2: { title: 'A Year in Bees', ms: 200 },
};

export function fetchTitle(id: number, abortSignal: AbortSignal): Promise<string> {
  sent(`GET /books/${id}`);
  abortSignal.addEventListener('abort', () => sent(`GET /books/${id} was canceled`));
  const { title, ms } = books[id] ?? { title: '', ms: 0 };
  return new Promise((resolve) => setTimeout(() => resolve(title), ms));
}
```

```ts hidden
import { open } from '../page';
import { BookPage } from './book-page';

const page = await open(BookPage);
await page.click('Book 2');
await page.wait(200);
await page.wait(300);
```

```output
Open the page
  Request: GET /books/1
  Page:
    [Book 1] [Book 2]
    Loading
Click "Book 2"
  Request: GET /books/1 was canceled
  Request: GET /books/2
  Page: (no change)
Wait 200 ms
  Page: A Year in Bees
Wait 300 ms
  Page: (no change)
```

The click changed `id`, so Angular canceled the first request and sent a new one. Even if the first response had arrived, the resource would have ignored it. Pass the `abortSignal` on to `fetch`, as `fetchTitle` does, so that the browser stops the download as well.

- **Check the error before the value.** When loading has failed, reading `value()` throws an error. In a `computed`, ask `hasValue()` first.
- **Return `undefined` from `params` to wait.** Nothing is loaded then. Use it when the visitor hasn't picked anything yet.

## httpResource

For requests to your own API, `httpResource` is shorter. It uses `HttpClient`, so your **interceptors** work here as well. Those are functions that every request goes through, for example to add a token:

`httpResource<Book>(() => '/api/books/' + this.id())`

The type in the angle brackets is only a claim, and nothing checks it at runtime. Describe the shape with a library such as Zod and pass `{ parse: (value) => bookSchema.parse(value) }`. A response with the wrong shape then becomes an error of this resource. Without the check, it causes a confusing error somewhere else, long after the request.

## Use it for reading, not for saving

A resource cancels a request that's no longer needed. That's right for loading. When saving, it could cut off the request, and you wouldn't know whether the server had already stored the data.

So save with an ordinary method, and then ask the resource to load again. A swimming club keeps a list of the people in a course:

```ts course-list.ts
import { Component, inject, resource, signal } from '@angular/core';
import { CourseApi } from './course-api';

@Component({
  selector: 'app-course-list',
  template: `
    @if (names.error()) {
      <p role="alert">The list couldn't be loaded</p>
    } @else {
      <p>{{ names.value().join(', ') }}</p>
    }
    <button (click)="add('Mia')" [disabled]="isSaving()">Add Mia</button>
    <p role="status">{{ message() }}</p>
  `,
})
export class CourseList {
  private readonly api = inject(CourseApi);
  protected readonly isSaving = signal(false);
  protected readonly message = signal('');
  protected readonly names = resource({
    loader: () => this.api.list(),
    defaultValue: [],
  });

  protected async add(name: string): Promise<void> {
    this.isSaving.set(true);
    try {
      await this.api.add(name);
      this.message.set(`${name} is in the course`);
      this.names.reload();
    } catch {
      this.message.set(`${name} couldn't be added. Please try again.`);
    } finally {
      this.isSaving.set(false);
    }
  }
}
```

```ts hidden course-api.ts
import { Service } from '@angular/core';
import { sent } from '../page';

@Service()
export class CourseApi {
  private readonly names = ['Ben'];
  private isAvailable = false;

  async list(): Promise<string[]> {
    sent('GET /courses/3/people');
    return [...this.names];
  }

  async add(name: string): Promise<void> {
    sent(`POST /courses/3/people, name: ${name}`);
    await new Promise((resolve) => setTimeout(resolve, 200));
    if (!this.isAvailable) {
      this.isAvailable = true;
      throw new Error('503');
    }
    this.names.push(name);
  }
}
```

```ts hidden
import { open } from '../page';
import { CourseList } from './course-list';

const page = await open(CourseList);
await page.click('Add Mia');
await page.wait(200);
await page.click('Add Mia');
await page.wait(200);
```

```output
Open the page
  Request: GET /courses/3/people
  Page:
    Ben
    [Add Mia]
Click "Add Mia"
  Request: POST /courses/3/people, name: Mia
  Page:
    Ben
    [Add Mia] (disabled)
Wait 200 ms
  Page:
    Ben
    [Add Mia]
    Mia couldn't be added. Please try again.
Click "Add Mia"
  Request: POST /courses/3/people, name: Mia
  Page:
    Ben
    [Add Mia] (disabled)
    Mia couldn't be added. Please try again.
Wait 200 ms
  Request: GET /courses/3/people
  Page:
    Ben, Mia
    [Add Mia]
    Mia is in the course
```

The first attempt failed. The list stayed as it was, and the message says what to do. While a request is on its way, the button is disabled, so a second click can't add Mia twice.

`reload` keeps the old list on the page until the new one has arrived, so the page doesn't jump. If that request fails, reading `value()` throws an error, even with a `defaultValue`. That's why the template asks for `error()` first.

## Where RxJS still fits

A resource sends its request as soon as a signal changes. For suggestions while someone types, you want to wait until they've stopped, and a server that keeps sending gives you more than one response. Use an [observable](/lessons/angular-rxjs) for both. `rxResource` loads from one, so you get the waiting from RxJS, and the value, the error and the loading state from the resource.

## Explain it

Answer out loud before you open the points: **how do you load data into an Angular component, and which cases does the page have to handle?**

<details>
<summary>What a good answer covers</summary>

- With a `resource`, you say which signals the request depends on and how to send it. For your own API, `httpResource` is shorter and uses your interceptors.
- The page handles three cases: it's still loading, it failed, or there's a value. Check the error first, because reading the value throws one when loading has failed.
- When the visitor picks something else, the first request is canceled. So a late response can't replace the right one.
- The type in `httpResource<Book>` is only a claim. Check the shape of the response at runtime.
- Don't save with it, because it could cancel the request. Save with an ordinary method, and then call `reload`.

</details>
