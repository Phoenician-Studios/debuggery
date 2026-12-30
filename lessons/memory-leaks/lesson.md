> A **memory leak** is memory that a program no longer needs and never frees. In JavaScript, that means an object you're finished with that can still be reached, because something still refers to it.

You never free memory yourself in JavaScript. The **garbage collector**, a part of the engine that runs now and then, removes every object that your running code can no longer reach. It can't know that you're finished with an object, only that nothing refers to it anymore.

A leak is easy to miss while you develop, because you reload the page every few minutes. In production, the page or the server gets slower over hours, and it's fine again after a restart. That's the usual sign. Three causes are common.

## Collections that only grow

A cache is a common one. If nothing ever removes an entry, every new key stays until the program ends. This example fills two caches with the pages of 5,000 visitors. One of them removes its oldest entry when it gets too large:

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

Give every cache a limit, a lifetime or both. The same goes for an array at the top of a module, such as a list of recent errors, because it lives as long as the program does.

## Listeners that nobody removed

When you register a callback, the other side keeps it, along with every variable that the callback uses. If the other side lives as long as the page, so does all of that. In this example, panels on a page listen to a news channel. Three of them are closed without unsubscribing, and one does it properly:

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

The three panels are gone from the screen, and the channel still calls their listeners, so their histories keep growing. Let the function that sets something up return a function that undoes it, as `subscribe` does here, and call that when you're finished.

`setInterval` works the same way. Until you call `clearInterval`, its callback stays in memory with everything it uses. For DOM events, one `AbortController` can remove a whole group of listeners: pass `{ signal }` to each `addEventListener`, and call `abort()` once.

## Notes about somebody else's objects

Sometimes you want to remember something about an object that you didn't create, such as when a page was first seen. If you use a `Map` for that, the map keeps all of those objects alive. A `WeakMap` doesn't. When nothing else refers to the object, its entry can be removed as well:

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

You can't loop over a `WeakMap` or ask for its size, because what's in it depends on when the garbage collector last ran.

## Finding a leak

1. Open the Memory panel in the browser's developer tools and take a **heap snapshot**, which is a list of everything in memory.
2. Do what you suspect ten times, such as opening and closing a dialog. Then take another snapshot.
3. Compare the two, and look for something of which there are ten more.
4. Select one of them. The list of **retainers** shows what refers to it, step by step, up to something that never goes away. One of those references shouldn't be there, and that's the leak.

For a server, start Node.js with `--inspect` and do the same from Chrome. In a graph of the memory, it's normal that the line rises and falls, because the garbage collector runs only now and then. If the low points keep getting higher, there's a leak.

## Explain it

Answer out loud before you open the points: **what causes memory leaks in JavaScript, and how do you find one?**

<details>
<summary>What a good answer covers</summary>

- The garbage collector only removes objects that your code can no longer reach. A leak is an object that you're finished with, while something still refers to it.
- A collection that only grows is a common cause, such as a cache without a limit.
- So is a listener or an interval that nobody removed. It keeps its callback, and everything that the callback uses.
- To find a leak, take a heap snapshot, do what you suspect ten times, and take another one. Then compare the two.
- The retainers of an object show what still refers to it.

</details>
