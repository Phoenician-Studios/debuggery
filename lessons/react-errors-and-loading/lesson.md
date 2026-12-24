> An **error boundary** is a component that shows something else when a component below it throws an error while rendering. **Suspense** does the same while a component below it is still loading.

If a component throws and nothing catches it, React removes the whole page. One missing name in a side panel, and people look at a white screen. An error boundary limits the damage to one part.

It's the one thing that still needs a class. Most projects use the `react-error-boundary` package, which does this and a little more.

```tsx
import { fireEvent, render, screen } from '@testing-library/react';
import { Component, useState, type ReactNode } from 'react';

interface BoundaryProps {
  children: ReactNode;
}

class ErrorBoundary extends Component<BoundaryProps, { hasFailed: boolean }> {
  override state = { hasFailed: false };

  static getDerivedStateFromError() {
    return { hasFailed: true };
  }

  override componentDidCatch(error: Error) {
    console.log(`report: ${error.message}`);
  }

  override render() {
    if (!this.state.hasFailed) return this.props.children;
    return <button onClick={() => this.setState({ hasFailed: false })}>Try again</button>;
  }
}

let isBroken = true;
function Weather() {
  if (isBroken) throw new Error('no temperature');
  return <p>18 degrees</p>;
}

function Page() {
  const [title] = useState('My page');
  return (
    <main>
      <h1>{title}</h1>
      <ErrorBoundary>
        <Weather />
      </ErrorBoundary>
    </main>
  );
}

const { container } = render(<Page />, { onCaughtError: () => {} });
console.log(container.textContent);

isBroken = false;
fireEvent.click(screen.getByRole('button'));
console.log(container.textContent);
```

```output
report: no temperature
My pageTry again
My page18 degrees
```

The title stayed. Put one boundary around the whole application, so there's never a white screen, and one around each part that the page can do without.

A boundary only catches errors from rendering and from effects. It doesn't see an error in a click handler or in a promise nobody waits for. Handle those with `try` and `catch`, and show the problem through state.

## Waiting

`Suspense` is the same idea for something that isn't ready yet. A component that reads a promise with `use` pauses, and the nearest `Suspense` above it shows its fallback.

```tsx
import { act, render } from '@testing-library/react';
import { Suspense, use } from 'react';

let send: (names: string[]) => void = () => {};
const guests = new Promise<string[]>((resolve) => (send = resolve));

function GuestList({ guests }: { guests: Promise<string[]> }) {
  return <p>{use(guests).join(', ')}</p>;
}

const { container } = await act(async () =>
  render(
    <main>
      <h1>Party</h1>
      <Suspense fallback={<p>Loading guests</p>}>
        <GuestList guests={guests} />
      </Suspense>
    </main>,
  ),
);
console.log(container.innerHTML);

await act(async () => send(['Ana', 'Ben']));
console.log(container.innerHTML);
```

```output
<main><h1>Party</h1><p>Loading guests</p></main>
<main><h1>Party</h1><p>Ana, Ben</p></main>
```

If the promise fails, `use` throws its error, and the error boundary above takes over. So the two belong together: `Suspense` for late, a boundary for broken.

The promise was made outside the component. Make it inside, and every render makes a new one, which is never ready. In a real application the promise comes from a framework or a library that keeps it, such as Next.js or TanStack Query.

`lazy(() => import('./Editor'))` works with `Suspense` as well. The code for the editor is downloaded when somebody first opens it. That's **code splitting**, and it keeps the first download small.

## Three things people see

For every part that loads something, decide what's shown while it's loading, when it failed and when there's nothing in it. The last one is forgotten most often. "No guests yet" and an empty white box are very different messages.
