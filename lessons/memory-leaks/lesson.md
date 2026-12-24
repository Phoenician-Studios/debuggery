> A **memory leak** is memory a program no longer needs but never frees. In JavaScript, that means an object you're done with that can still be reached, because something still refers to it.

You never free memory yourself. The garbage collector, a part of the engine that runs now and then, removes whatever your running code can no longer reach.

The usual sign is a page or a server that gets slower over hours, and is fine again after a restart.

## Lists that only grow

A cache is the most common one. Every new key stays forever.

```ts
class SmallCache<Value> {
  private readonly entries = new Map<string, Value>();
  private readonly limit: number;

  constructor(limit: number) {
    this.limit = limit;
  }

  get size(): number {
    return this.entries.size;
  }

  set(key: string, value: Value): void {
    this.entries.set(key, value);
    if (this.entries.size <= this.limit) return;
    const oldest = this.entries.keys().next();
    if (!oldest.done) this.entries.delete(oldest.value);
  }
}

const forever = new Map<string, string>();
const bounded = new SmallCache<string>(100);
for (let visitor = 0; visitor < 5000; visitor += 1) {
  forever.set(`visitor ${visitor}`, 'page');
  bounded.set(`visitor ${visitor}`, 'page');
}
console.log(forever.size, bounded.size);
```

```output
5000 100
```

Give every cache a limit, a lifetime or both. The same goes for arrays at the top of a module: a list of recent errors, a log you keep for later.

## Listeners nobody removed

When you register a callback, the other side keeps it, along with everything the callback uses. If the other side lives as long as the page, so does your object.

```ts
class Channel {
  private readonly listeners = new Set<(text: string) => void>();

  subscribe(listener: (text: string) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  get listenerCount(): number {
    return this.listeners.size;
  }
}

const news = new Channel();

function openPanel(): () => void {
  const history: string[] = [];
  return news.subscribe((text) => history.push(text));
}

for (let i = 0; i < 3; i += 1) openPanel();
console.log(`forgotten: ${news.listenerCount}`);

const close = openPanel();
close();
console.log(`after closing one properly: ${news.listenerCount}`);
```

```output
forgotten: 3
after closing one properly: 3
```

Three panels are gone from the screen, and all three histories keep growing. Return the way to undo it from the function that sets it up, and call it. `setInterval` is the same: until `clearInterval`, its callback stays, with all it uses.

For DOM events, one `AbortController` can remove a whole group: pass `{ signal }` to each `addEventListener`, and call `abort()` once.

## Remembering something about an object

If you use a `Map` to keep notes about objects that aren't yours, the map keeps them all alive. A `WeakMap` doesn't count as holding on. When nothing else uses the object, its entry goes too.

```ts
const firstSeen = new WeakMap<object, number>();

function noteVisit(page: object, minute: number): number {
  const known = firstSeen.get(page);
  if (known !== undefined) return known;
  firstSeen.set(page, minute);
  return minute;
}

const page = { title: 'Home' };
console.log(noteVisit(page, 5), noteVisit(page, 90));
```

```output
5 5
```

You can't loop over a `WeakMap` or ask for its size, because what's in it depends on when the collector last ran.

## Finding one

1. Open the Memory panel in the browser's developer tools and take a heap snapshot, which is a list of everything in memory.
2. Do the thing you suspect ten times, such as opening and closing a dialog. Take another.
3. Compare the two, and look for something there are ten more of.
4. Select one. The retainers list shows what's holding it, up to something that never goes away. The leak is one of the links in that chain.

For a server, start Node with `--inspect` and do the same from Chrome. A graph that rises and falls is healthy. One whose low points keep getting higher isn't.
