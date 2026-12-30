> An **observable** is a source of values that arrive over time, and it does nothing until something subscribes to it. **RxJS** is the library that provides observables, and the operators to combine and change them.

A promise gives you one value. Much of what happens on a page doesn't fit that: a field changes with every key, a server keeps sending messages, and a visitor goes to another page while a request is still on its way. Observables describe all of these as a stream of values that you can filter, delay, combine and cancel. Angular uses them for HTTP requests, for the router and in its older forms.

They're easy to start and easy to get wrong, for two reasons: it isn't obvious when one does its work, and many of them never end.

## Nothing happens until you subscribe

This observable counts down for a rocket launch, and two people subscribe to it:

```ts
import { Observable } from 'rxjs';

const countdown = new Observable<number>((subscriber) => {
  console.log('(starting)');
  subscriber.next(2);
  subscriber.next(1);
  subscriber.complete();
});

console.log('Nobody has subscribed yet');
countdown.subscribe((seconds) => console.log('First subscriber:', seconds));
countdown.subscribe((seconds) => console.log('Second subscriber:', seconds));
```

```output
Nobody has subscribed yet
(starting)
First subscriber: 2
First subscriber: 1
(starting)
Second subscriber: 2
Second subscriber: 1
```

It started twice, once for each subscriber. An observable like this is called **cold**. A **hot** one sends the same values to everyone who listens at that moment, as mouse clicks do, or a `Subject`, which is an observable that you can send values into yourself.

The requests of `HttpClient` are cold, so two subscribers mean two requests. When a page asks the server for the same thing twice, look for two subscriptions, often two `async` pipes in one template. The operator `shareReplay` lets several subscribers share one request.

## Suggestions while someone types

A delivery form suggests streets while the sender types. That takes three decisions, and interviewers like the question because people often forget the last one: wait until the typing has stopped, skip a value that's the same as the last one, and drop the old request when a new one starts. In RxJS, each of them is an operator:

```ts street-field.ts
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  Observable,
  of,
  Subject,
  switchMap,
} from 'rxjs';
import { StreetApi } from './street-api';

@Component({
  selector: 'app-street-field',
  template: `
    <label>Street <input #street (input)="typed.next(street.value)" /></label>
    @for (name of streets(); track name) {
      <p>{{ name }}</p>
    }
  `,
})
export class StreetField {
  private readonly api = inject(StreetApi);
  protected readonly typed = new Subject<string>();

  protected readonly streets = toSignal(
    this.typed.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap((text) => (text === '' ? of([]) : this.find(text))),
    ),
    { initialValue: [] },
  );

  private find(text: string): Observable<string[]> {
    return this.api.find(text).pipe(catchError(() => of([])));
  }
}
```

```ts hidden street-api.ts
import { Service } from '@angular/core';
import { map, Observable, timer } from 'rxjs';
import { sent } from '../page';

const answers: Record<string, { streets: string[]; ms: number }> = {
  Ha: { streets: ['Hall Lane', 'Harbor Street', 'Hazel Way'], ms: 800 },
  Harb: { streets: ['Harbor Street'], ms: 200 },
};

@Service()
export class StreetApi {
  find(text: string): Observable<string[]> {
    const { streets, ms } = answers[text] ?? { streets: [], ms: 0 };
    return new Observable((subscriber) => {
      sent(`GET /streets?start=${text}`);
      return timer(ms)
        .pipe(map(() => streets))
        .subscribe(subscriber);
    });
  }
}
```

```ts hidden
import { open } from '../page';
import { StreetField } from './street-field';

const page = await open(StreetField);
await page.type('H', 'Street');
await page.type('Ha', 'Street');
await page.wait(300);
await page.type('Harb', 'Street');
await page.wait(500);
await page.wait(500);
```

```output
Open the page
  Page: Street ""
Type "H" into "Street"
  Page: Street "H"
Type "Ha" into "Street"
  Page: Street "Ha"
Wait 300 ms
  Request: GET /streets?start=Ha
  Page: (no change)
Type "Harb" into "Street"
  Page: Street "Harb"
Wait 500 ms
  Request: GET /streets?start=Harb
  Page:
    Street "Harb"
    Harbor Street
Wait 500 ms
  Page: (no change)
```

`StreetApi`, which isn't shown here, sends the request. The letter H never caused one, because the next key came within 300 ms. The response for "Ha" would have come after the one for "Harb" and replaced it, but `switchMap` had already unsubscribed from it. `HttpClient` cancels a request when that happens.

`catchError` belongs to the single request, which is why it's in `find`. An error that reaches the outer stream ends it, and the field would stop suggesting anything until the page is loaded again. An empty field needs no request at all, so `of([])` clears the suggestions.

`switchMap` has three relatives. They differ in what they do when a new value arrives while the last one is still busy:

| Operator     | What happens to the new value | Good for                   |
| ------------ | ----------------------------- | -------------------------- |
| `switchMap`  | It replaces the old one       | Suggestions, changing page |
| `concatMap`  | It waits in line              | Saving changes in order    |
| `mergeMap`   | Both run at the same time     | Independent work           |
| `exhaustMap` | It's ignored                  | A pay button pressed twice |

Don't use `switchMap` for saving. It stops listening for the response, but the server may have done the work already.

## Stop when the component is gone

A request ends by itself after its response. Streams such as `interval`, `valueChanges` and your own subjects don't. If a component subscribes to one and never unsubscribes, the subscription goes on after the component has left the page, and keeps it in memory.

While somebody watches a video, this page tells the server every second that they're still there:

```ts video-page.ts
import { Component } from '@angular/core';
import { interval } from 'rxjs';
import { reportWatching } from './api';

@Component({
  selector: 'app-video-page',
  template: `<h1>How a canal lock works</h1>`,
})
export class VideoPage {
  constructor() {
    interval(1000).subscribe(() => reportWatching());
  }
}
```

```ts hidden api.ts
import { sent } from '../page';

export const reportWatching = () => sent('POST /videos/12/watching');
```

```ts hidden
import { open } from '../page';
import { VideoPage } from './video-page';

const page = await open(VideoPage);
await page.wait(1000);
await page.leave();
await page.wait(1000);
```

```output
Open the page
  Page: How a canal lock works
Wait 1000 ms
  Request: POST /videos/12/watching
  Page: (no change)
Leave the page
Wait 1000 ms
  Request: POST /videos/12/watching
```

The visitor has left, and the server still hears that they're watching. Somebody who opens five videos has five of these running. `takeUntilDestroyed` ends the subscription together with the component:

```diff video-page.ts
 import { Component } from '@angular/core';
+import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
 import { interval } from 'rxjs';
@@
-    interval(1000).subscribe(() => reportWatching());
+    interval(1000)
+      .pipe(takeUntilDestroyed())
+      .subscribe(() => reportWatching());
```

```output
Open the page
  Page: How a canal lock works
Wait 1000 ms
  Request: POST /videos/12/watching
  Page: (no change)
Leave the page
Wait 1000 ms
  (nothing happens)
```

`toSignal` and the `async` pipe unsubscribe as well, so a stream that only feeds a template needs nothing else.

## Observable or signal?

Use a signal for a value that always exists, such as the selected tab or the list on the page. Use an observable for events over time, when you have to wait, combine or cancel. `toSignal` connects the two, as in the street field: RxJS decides when to ask, and the template reads the result as a signal.

## Explain it

Answer out loud before you open the points: **which operator would you use for a search box, and which for a pay button?**

<details>
<summary>What a good answer covers</summary>

- `switchMap` for the search: a new value makes the old request useless, so it's dropped.
- `debounceTime` before it, so that not every key press sends a request.
- `exhaustMap` for the pay button: a second press is ignored while the first is on its way.
- `concatMap` when every value counts and the order matters. `mergeMap` when the order doesn't.
- `switchMap` stops listening. It doesn't undo what the server has already done.

</details>
