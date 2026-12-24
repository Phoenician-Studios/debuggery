> An **observable** is a source of values that arrive over time, and it does nothing until something subscribes to it. **RxJS** is the library that provides observables and the operators to combine and change them.

A promise gives you one answer, and an observable can give you many. Angular uses them for HTTP requests, route changes and form values.

```ts
import { Observable } from 'rxjs';

const countdown = new Observable<number>((subscriber) => {
  console.log('started');
  subscriber.next(2);
  subscriber.next(1);
  subscriber.complete();
});

console.log('nothing yet');
countdown.subscribe((n) => console.log(`first: ${n}`));
countdown.subscribe({
  next: (n) => console.log(`second: ${n}`),
  complete: () => console.log('done'),
});
```

```output
nothing yet
started
first: 2
first: 1
started
second: 2
second: 1
done
```

It started twice, once for each subscriber. An observable that starts anew for each subscriber is called **cold**. One that sends the same values to everyone, whether or not anybody listens, is **hot**, such as a `Subject` or mouse clicks. The requests from `HttpClient` are cold, so two subscribers mean two requests. If a page asks the server for the same thing twice, look for two subscriptions, often two `async` pipes in one template. `shareReplay` lets them share one.

## Search as you type

This is the classic interview question, and the reason many people like RxJS. Wait until the typing stops, skip a repeat, and forget the old request when a new one starts.

```ts
import { debounceTime, distinctUntilChanged, firstValueFrom, Subject, switchMap } from 'rxjs';

// Stands in for a server whose answers we send by hand.
const answers: Record<string, Subject<string>> = { par: new Subject(), paris: new Subject() };
const asked = new Subject<string>();
const search = (term: string) => {
  console.log(`ask the server for ${term}`);
  asked.next(term);
  return answers[term] ?? [];
};

const typed = new Subject<string>();
typed
  .pipe(debounceTime(100), distinctUntilChanged(), switchMap(search))
  .subscribe((results) => console.log(results));

typed.next('p');
typed.next('pa');
typed.next('par');
await firstValueFrom(asked);

typed.next('paris');
await firstValueFrom(asked);
answers['par']?.next('results for par');
answers['paris']?.next('results for paris');
```

```output
ask the server for par
ask the server for paris
results for paris
```

The answer for "par" came late, and nobody saw it. `switchMap` had stopped listening when "paris" came along. Its relatives differ in what they do when a new value comes while the last one is still busy:

| Operator     | A new value arrives while one is busy | Good for                   |
| ------------ | ------------------------------------- | -------------------------- |
| `switchMap`  | Drop the old one                      | Searching, changing page   |
| `concatMap`  | Wait in line                          | Saving changes in order    |
| `mergeMap`   | Run both                              | Independent work           |
| `exhaustMap` | Ignore the new one                    | A pay button pressed twice |

Don't use `switchMap` for saving. A dropped answer doesn't mean the server didn't do the work.

Put `catchError` inside the function you give `switchMap`. An error that reaches the outer stream ends it, and the search box stops working until the page is reloaded.

## Stop when the component goes

A subscription to something that never ends keeps running after the component is gone, and keeps the component in memory. `takeUntilDestroyed` ends it for you.

```ts
import { Component } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';

const messages = new Subject<string>();

@Component({ selector: 'app-careless', template: `` })
class Careless {
  constructor() {
    messages.subscribe((text) => console.log(`careless got ${text}`));
  }
}

@Component({ selector: 'app-tidy', template: `` })
class Tidy {
  constructor() {
    messages.pipe(takeUntilDestroyed()).subscribe((text) => console.log(`tidy got ${text}`));
  }
}

const careless = TestBed.createComponent(Careless);
const tidy = TestBed.createComponent(Tidy);
messages.next('one');
careless.destroy();
tidy.destroy();
messages.next('two');
```

```output
careless got one
tidy got one
careless got two
```

A request from `HttpClient` ends by itself after one answer. Streams such as `valueChanges`, `interval` and your own subjects don't.

## Observable or signal?

Use a signal for a value that always exists, such as the selected tab or the list on the screen. Use an observable for events over time, when you need to wait, combine or cancel. `toSignal` turns the end of a stream into a signal for your template, and it unsubscribes for you too.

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
