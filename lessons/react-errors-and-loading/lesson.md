> An **error boundary** is a component that shows something else when a component below it throws an error while rendering. **Suspense** does the same while a component below it is still loading.

When a component throws and nothing catches the error, React removes the whole page, because half of a broken page could be worse than none. One missing value in a side panel then leaves people with a white screen. An error boundary limits the damage to the part that's broken.

A botanical garden shows the weather above its opening hours. The weather comes from another company's API, and one day a report arrives without a temperature:

```tsx ErrorBoundary.tsx
import { Component, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, { hasFailed: boolean }> {
  override state = { hasFailed: false };

  static getDerivedStateFromError() {
    return { hasFailed: true };
  }

  override componentDidCatch(error: Error) {
    console.log(`report the error: ${error.message}`);
  }

  override render() {
    return this.state.hasFailed ? this.props.fallback : this.props.children;
  }
}
```

```tsx Weather.tsx
export interface WeatherReport {
  temperature: number;
}

export function Weather({ report }: { report: WeatherReport }) {
  return <p>{report.temperature.toFixed()} degrees</p>;
}
```

```tsx GardenPage.tsx
import { ErrorBoundary } from './ErrorBoundary';
import { Weather, type WeatherReport } from './Weather';

export function GardenPage({ report }: { report: WeatherReport }) {
  return (
    <main>
      <h1>Botanical garden</h1>
      <ErrorBoundary fallback={<p>The weather isn't available</p>}>
        <Weather report={report} />
      </ErrorBoundary>
      <p>Open today until 18:00</p>
    </main>
  );
}
```

```tsx hidden
import { open } from '../page';
import { GardenPage } from './GardenPage';

await open(<GardenPage report={JSON.parse('{}')} />);
```

```output
Open the page
  Console: report the error: Cannot read properties of undefined (reading 'toFixed')
  Page:
    Botanical garden
    The weather isn't available
    Open today until 18:00
```

The visitors still get the opening hours, and the developers get a report. `getDerivedStateFromError` switches to the fallback, and `componentDidCatch` is the place to send the error to your error tracking.

This is the one thing in React that still needs a class. Many projects use the package `react-error-boundary`, which also lets people try again. Put one boundary around the whole application, so that nobody ever sees a white screen, and one around each part that the page can do without.

A boundary catches errors from rendering and from effects. It doesn't see an error in a click handler, in a timer or in a promise that nobody waits for. Catch those yourself, and show the problem through state.

## While something is loading

A component can read a promise with `use`. As long as the promise isn't settled, the component is paused, and the nearest `Suspense` above it shows its fallback.

The page of a bookshop shows the title at once, and the reviews when they arrive. Loading them can fail as well, so there's an error boundary around it:

```tsx Reviews.tsx
import { use } from 'react';

export interface Review {
  id: string;
  text: string;
}

export function Reviews({ reviews }: { reviews: Promise<Review[]> }) {
  const loaded = use(reviews);
  if (loaded.length === 0) return <p>No reviews yet</p>;
  return loaded.map(({ id, text }) => <p key={id}>“{text}”</p>);
}
```

```tsx BookPage.tsx
import { Suspense } from 'react';
import { ErrorBoundary } from './ErrorBoundary';
import { Reviews, type Review } from './Reviews';

export function BookPage({ reviews }: { reviews: Promise<Review[]> }) {
  return (
    <main>
      <h1>The Old Lighthouse</h1>
      <ErrorBoundary fallback={<p>The reviews couldn't be loaded</p>}>
        <Suspense fallback={<p>Loading the reviews</p>}>
          <Reviews reviews={reviews} />
        </Suspense>
      </ErrorBoundary>
    </main>
  );
}
```

```tsx hidden
import { open } from '../page';
import { BookPage } from './BookPage';

const loaded = [
  { id: 'r-1', text: 'I read it in one night' },
  { id: 'r-2', text: 'Too much fog' },
];
const reviews = new Promise<typeof loaded>((resolve) => setTimeout(() => resolve(loaded), 300));
const page = await open(<BookPage reviews={reviews} />);
await page.wait(300);
```

```output
Open the page
  Page:
    The Old Lighthouse
    Loading the reviews
Wait 300 ms
  Page:
    The Old Lighthouse
    “I read it in one night”
    “Too much fog”
```

If the promise is rejected, `use` throws its error, and the boundary shows its own fallback. `Suspense` is there for data that's late, and the boundary for data that never comes.

`BookPage` receives the promise as a prop for a reason. A component that created it while rendering would create a new one on every render, and wait for each of them in turn. In a real application, the promise comes from something that keeps it between renders, such as Next.js, a router or TanStack Query.

`Suspense` also works with `lazy(() => import('./Editor'))`, which downloads the code of a component when it's first shown. That's called **code splitting**, and it makes the first download smaller.

## Decide what each part shows

For every part of a page that loads something, there are three more situations besides the one in the design: it's still loading, it failed, or there's nothing in it. The empty one is easy to forget, because developers usually test with data. "No reviews yet" tells people something, and an empty white space makes them wonder whether the page is broken.

## Explain it

Answer out loud before you open the points: **what is an error boundary, and which errors doesn't it catch?**

<details>
<summary>What a good answer covers</summary>

- It's a component that shows a fallback when a component below it throws an error while rendering. Without one, React removes the whole page.
- It also catches errors from effects.
- It doesn't catch an error in a click handler, in a timer or in a promise that nobody waits for. Catch those yourself, and show the problem through state.
- It has to be a class, with `getDerivedStateFromError` for the fallback and `componentDidCatch` for the report. Many projects use the package `react-error-boundary`.
- Put one around the whole application, and one around each part that the page can do without.

</details>
