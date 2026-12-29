> **`TestBed`** is Angular's testing utility. It sets up a small application for each test, which injects services and puts components on a page.

A component doesn't work alone. It asks Angular for its services, and Angular decides when the page is updated. Create one with `new` in a test, and you have a class without either of them. `TestBed` gives a component the surroundings it has in your application. It also lets you replace the parts that a test shouldn't use, such as the real server.

A museum lets visitors join a guided tour as long as there are places left:

```ts tour-places.ts
import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-tour-places',
  template: `
    <p role="status">{{ message() }}</p>
    <button (click)="join()" [disabled]="places() === 0">Join the tour</button>
  `,
})
export class TourPlaces {
  protected readonly places = signal(2);
  protected readonly message = computed(() =>
    this.places() === 0 ? 'The tour is full' : `Places left: ${this.places()}`,
  );

  protected join(): void {
    this.places.update((places) => places - 1);
  }
}
```

```ts tour-places.spec.ts
import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';
import { TourPlaces } from './tour-places';

it('has one place less after somebody joins', async () => {
  const fixture = TestBed.createComponent(TourPlaces);
  const page: HTMLElement = fixture.nativeElement;
  await fixture.whenStable();
  page.querySelector('button')?.click();
  expect(page.querySelector('[role=status]')?.textContent).toBe('Places left: 1');
});
```

```output
✗ has one place less after somebody joins
    AssertionError: expected 'Places left: 2' to be 'Places left: 1' // Object.is equality
```

The component is fine, and the test fails. The click changed the signal at once, but Angular updates the page a moment later. `fixture.whenStable()` waits for that:

```diff tour-places.spec.ts
   page.querySelector('button')?.click();
+  await fixture.whenStable();
   expect(page.querySelector('[role=status]')?.textContent).toBe('Places left: 1');
```

```output
✓ has one place less after somebody joins
```

You'll also see tests that call `fixture.detectChanges()` after every step, which updates the page by hand. Waiting is closer to what happens in a browser. If a component forgets to tell Angular about a [change](/lessons/angular-change-detection), a test that waits finds out, while `detectChanges` can hide it.

Everything in the test is something a visitor can do or see. It doesn't call `join()` or read `places`, so you can rename both, and it still passes. Testing Library has a version for Angular too, with the same idea. It finds elements by their role and name.

## Replace a service

A component gets its services from Angular, so a test can hand it a different one. This page of a weather site greets visitors with their city. `CityFinder` asks the browser where they are, which can fail, and doesn't work in a test at all:

```ts welcome.ts
import { Component, inject, signal } from '@angular/core';
import { CityFinder } from './city-finder';

@Component({
  selector: 'app-welcome',
  template: `
    <h1>{{ title() }}</h1>
    <button (click)="findCity()">Use my location</button>
  `,
})
export class Welcome {
  private readonly cityFinder = inject(CityFinder);
  protected readonly title = signal('The weather today');

  protected async findCity(): Promise<void> {
    try {
      this.title.set(`The weather in ${await this.cityFinder.find()}`);
    } catch {
      this.title.set("We couldn't find your city");
    }
  }
}
```

```ts welcome.spec.ts
import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';
import { CityFinder } from './city-finder';
import { Welcome } from './welcome';

async function titleWith(find: CityFinder['find']): Promise<string | null | undefined> {
  const cityFinder = { find } satisfies Partial<CityFinder>;
  TestBed.configureTestingModule({ providers: [{ provide: CityFinder, useValue: cityFinder }] });
  const fixture = TestBed.createComponent(Welcome);
  const page: HTMLElement = fixture.nativeElement;
  page.querySelector('button')?.click();
  await fixture.whenStable();
  return page.querySelector('h1')?.textContent;
}

it('names the city', async () => {
  expect(await titleWith(async () => 'Turin')).toBe('The weather in Turin');
});

it('says so when it cannot find the city', async () => {
  const find = () => Promise.reject(new Error('Location is turned off'));
  expect(await titleWith(find)).toBe("We couldn't find your city");
});
```

```ts hidden city-finder.ts
import { Service } from '@angular/core';

@Service()
export class CityFinder {
  async find(): Promise<string> {
    throw new Error('There is no location in a test');
  }
}
```

```output
✓ names the city
✓ says so when it cannot find the city
```

The second test covers what's hard to try by hand, because you would have to turn off your location first. `satisfies Partial<CityFinder>` makes TypeScript compare the replacement with the real class. If someone renames `find`, the test no longer compiles. Without it, the test would go on checking a method that the application doesn't have.

## Supply the response yourself

A service that uses `HttpClient` needs a server. `provideHttpClientTesting` takes its place, and your test decides what the response is. This service of a train company asks for the stations of a line, and tries a second time when the first request fails:

```ts stations.ts
import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { map, retry, type Observable } from 'rxjs';

@Service()
export class Stations {
  private readonly http = inject(HttpClient);

  names(line: string): Observable<string[]> {
    return this.http.get<{ name: string }[]>('/api/stations', { params: { line } }).pipe(
      retry(1),
      map((stations) => stations.map(({ name }) => name)),
    );
  }
}
```

```ts stations.spec.ts
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { Stations } from './stations';

let server: HttpTestingController;

beforeEach(() => {
  TestBed.configureTestingModule({ providers: [provideHttpClientTesting()] });
  server = TestBed.inject(HttpTestingController);
});

afterEach(() => server.verify());

it('returns the names of the stations on a line', async () => {
  const names = firstValueFrom(TestBed.inject(Stations).names('U4'));
  server.expectOne('/api/stations?line=U4').flush([{ name: 'Harbor' }, { name: 'Zoo' }]);
  expect(await names).toEqual(['Harbor', 'Zoo']);
});

it('tries again after an error', async () => {
  const names = firstValueFrom(TestBed.inject(Stations).names('U4'));
  const error = { status: 503, statusText: 'Service Unavailable' };
  server.expectOne('/api/stations?line=U4').flush(null, error);
  server.expectOne('/api/stations?line=U4').flush([{ name: 'Harbor' }]);
  expect(await names).toEqual(['Harbor']);
});
```

```output
✓ returns the names of the stations on a line
✓ tries again after an error
```

`expectOne` fails unless there's exactly one open request to that URL, and `flush` gives it a response. `verify` runs after each test, and fails if there was a request that the test didn't expect. That's how you find a service that asks for the same thing twice.

## What to test where

- **Rules and calculations** are plain functions. Test them without `TestBed`.
- **Services** need a response from the server, and an error as well.
- **Components** need the page, and what happens when someone uses it.
- **The few paths that must never break**, such as signing in or paying, are worth a test in a real browser with a tool such as Playwright.

A component library changes its HTML from time to time, and tests that look for its elements then fail. Angular Material comes with **component harnesses** for this reason. They give a test methods such as `open()`, and know the HTML so that your test doesn't have to.
