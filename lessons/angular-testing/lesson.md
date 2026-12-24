> **`TestBed`** is Angular's tool for tests. It sets up a small application for each test, which injects services and puts components on a page.

You don't always need it. A service that only takes plain values is a class like any other, so make one in the test and call it.

New projects run their tests with Vitest. The examples here print what they find, and in a real test you'd write `expect(...)` there.

```ts
import { Component, computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

@Component({
  selector: 'app-seats',
  template: `
    <p role="status">{{ message() }}</p>
    <button (click)="take()" [disabled]="free() === 0">Take a seat</button>
  `,
})
class Seats {
  protected readonly free = signal(2);
  protected readonly message = computed(() =>
    this.free() === 0 ? 'Sold out' : `${this.free()} left`,
  );

  protected take(): void {
    this.free.update((free) => free - 1);
  }
}

const fixture = TestBed.createComponent(Seats);
const page: HTMLElement = fixture.nativeElement;
const status = () => page.querySelector('[role=status]')?.textContent;
const button = page.querySelector('button');
await fixture.whenStable();
console.log(status());

button?.click();
console.log(status());
await fixture.whenStable();
console.log(status());

button?.click();
await fixture.whenStable();
console.log(status(), button?.disabled);
```

```output
2 left
2 left
1 left
Sold out true
```

The second line still says "2 left". The signal had changed, and Angular hadn't drawn yet. It does that a moment later, and `await fixture.whenStable()` waits for it. Older tests call `fixture.detectChanges()` after every step. Waiting is closer to what happens in a browser, and it finds the bugs where nobody told Angular about a change.

The test clicks the button and reads the text. It doesn't call `take()` or look at `free`, so you can change both. Testing Library exists for Angular too, and finds things by role and name.

## Put your own service in

A component asks for its services with `inject()`. The test can decide what it gets.

```ts
import { Component, inject, Injectable, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

@Injectable({ providedIn: 'root' })
class Location {
  async city(): Promise<string> {
    throw new Error('Not in a test, please');
  }
}

@Component({
  selector: 'app-welcome',
  template: `<h1>{{ greeting() }}</h1>
    <button (click)="locate()">Where am I?</button>`,
})
class Welcome {
  private readonly location = inject(Location);
  protected readonly greeting = signal('Hello');

  protected async locate(): Promise<void> {
    try {
      this.greeting.set(`Hello, ${await this.location.city()}`);
    } catch {
      this.greeting.set('Hello, wherever you are');
    }
  }
}

async function greetingWith(city: () => Promise<string>): Promise<string | null | undefined> {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    providers: [{ provide: Location, useValue: { city } satisfies Partial<Location> }],
  });
  const fixture = TestBed.createComponent(Welcome);
  const page: HTMLElement = fixture.nativeElement;
  page.querySelector('button')?.click();
  await fixture.whenStable();
  return page.querySelector('h1')?.textContent;
}

console.log(await greetingWith(async () => 'Turin'));
console.log(await greetingWith(() => Promise.reject(new Error('no signal'))));
```

```output
Hello, Turin
Hello, wherever you are
```

`satisfies Partial<Location>` makes TypeScript check your stand-in. If somebody renames `city`, the test stops compiling and doesn't quietly test something that no longer exists.

Your test runner resets `TestBed` between tests. The example has to do it by hand.

## Answers from the server

For a service that uses `HttpClient`, let the request go out and answer it yourself. That tests the address and how you treat the answer.

```ts
import { HttpClient, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { inject, Injectable } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { catchError, map, of, type Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
class Stations {
  private readonly http = inject(HttpClient);

  names(line: string): Observable<string[]> {
    return this.http.get<{ name: string }[]>('/api/stations', { params: { line } }).pipe(
      map((stations) => stations.map(({ name }) => name)),
      catchError(() => of([])),
    );
  }
}

TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
const stations = TestBed.inject(Stations);
const server = TestBed.inject(HttpTestingController);

stations.names('U4').subscribe((names) => console.log(names));
server.expectOne('/api/stations?line=U4').flush([{ name: 'Harbor' }, { name: 'Zoo' }]);

stations.names('U9').subscribe((names) => console.log(names));
server
  .expectOne('/api/stations?line=U9')
  .flush('Down', { status: 503, statusText: 'Service Unavailable' });

server.verify();
console.log('no other requests');
```

```output
[ 'Harbor', 'Zoo' ]
[]
no other requests
```

`verify()` fails if there was a request that nobody expected. Call it after each test. It finds the page that asks for the same thing twice.

## What to test where

- Rules and calculations: plain functions, no `TestBed`.
- A service: with `HttpTestingController`, including the answer that isn't a 200.
- A component: what's on the page and what happens on a click. For your own building blocks and Angular Material, a component harness gives a test methods such as `open()`, so that it doesn't depend on their HTML.
- The few paths that must never break: Playwright, in a real browser.
