> **Browser storage** is what a page can keep on the visitor's device, so that it's still there after a reload. The main kinds are cookies, `localStorage`, `sessionStorage` and IndexedDB.

All but cookies belong to an **origin**: the scheme, the host and the port of an address together. `https://shop.example` and `https://blog.shop.example` are two origins, so neither can read what the other stored. A cookie belongs to a host, on every port. With the attribute `Domain`, it belongs to a domain and all its subdomains.

| Kind             | Stays                | Room      | Holds          |
| ---------------- | -------------------- | --------- | -------------- |
| Cookie           | Until it expires     | 4 kB each | Text           |
| `localStorage`   | No expiry date       | 5 MB      | Text           |
| `sessionStorage` | Until the tab closes | 5 MB      | Text           |
| IndexedDB        | No expiry date       | Many GB   | Objects, files |

The sizes are rough, and differ between browsers. A cookie without `Max-Age` or `Expires` is a **session cookie**, which goes when the browser closes, unless the browser restores its tabs. "No expiry date" doesn't mean forever. The visitor can clear it, and the browser may delete it when the disk is full. Safari deletes what scripts stored, on sites that you haven't clicked or tapped on during the last seven days of using it. So it's a copy or a convenience, and anything that matters is also on the server.

## How to choose

- **A cookie** if the server needs it with every request, such as the session id. It's sent every time, so keep it small. The lesson on [cookies](/#/lessons/cookies) explains its attributes.
- **`localStorage`** for a little text that only the page needs, such as the chosen theme.
- **`sessionStorage`** for something that belongs to one tab, such as a half-finished form. It survives a reload, and two tabs don't get in each other's way. Leave out passwords and card numbers.
- **IndexedDB** for a lot of data, for files, or for an app that works offline.
- **The address** if somebody should be able to share it or go back to it, such as a filter or a page number. That isn't storage, but it's often the better answer.

`localStorage`, `sessionStorage` and IndexedDB don't exist on a server. If a server renders the page, it can't know a theme from `localStorage`, so the wrong one shows for a moment. A cookie solves that, because the server gets it with the request.

## Only text

`localStorage` and `sessionStorage` turn every value into a string.

```ts
localStorage.setItem('volume', String(7));
localStorage.setItem('muted', String(false));

console.log(typeof localStorage.getItem('volume'));
console.log(localStorage.getItem('muted') ? 'muted' : 'sound on');
console.log(localStorage.getItem('speed'));
```

```output
string
muted
null
```

The text `"false"` isn't empty, so it counts as true. Compare it with `=== 'true'`, or store JSON. A key that isn't there gives `null`.

## Don't trust what you read

What you read was written by an older version of your code, or by the visitor. It can also be missing, or not be JSON at all. Check it as you'd check data from a server, and have a default.

```ts
interface Settings {
  theme: 'light' | 'dark';
}

function isSettings(value: unknown): value is Settings {
  if (typeof value !== 'object' || value === null || !('theme' in value)) return false;
  return value.theme === 'light' || value.theme === 'dark';
}

function loadSettings(): Settings {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem('settings') ?? 'null');
    if (isSettings(saved)) return saved;
  } catch {
    // It isn't JSON, or the visitor doesn't allow storage.
  }
  return { theme: 'light' };
}

for (const saved of ['{ "theme": "dark" }', '{ "darkMode": true }', '{ "theme":']) {
  localStorage.setItem('settings', saved);
  console.log(loadSettings().theme);
}
```

```output
dark
light
light
```

The second value has the shape of an older version, and the third one was cut off. Without the check, the first visit after a release breaks the page for everybody who was there before, and a reload doesn't help.

## It can be full, or not allowed

`setItem` throws a `QuotaExceededError` when there's no room. Reading `localStorage` can throw as well, if the visitor blocks cookies and site data.

```ts
localStorage.setItem('draft', 'Dear Ms. Oduya');
try {
  localStorage.setItem('photo', 'x'.repeat(6 * 1024 * 1024));
} catch (error) {
  console.log(error instanceof DOMException && error.name);
}
console.log(localStorage.getItem('draft'), localStorage.getItem('photo'));
```

```output
QuotaExceededError
Dear Ms. Oduya null
```

What was stored before is still there. Decide what the page does without storage. Usually it works as before and only forgets.

Both are **synchronous**: no other code of the page runs until they're done. That's fine for a few settings. With megabytes, the page stops responding.

## Several tabs

All tabs of an origin share one `localStorage`. When one of them changes it, the others get a `storage` event. The tab that made the change doesn't.

```ts
// A frame from the same origin stands in for a second tab.
const otherTab = document.body.appendChild(document.createElement('iframe')).contentWindow;

const heard = new Promise<StorageEvent>((resolve) => {
  addEventListener('storage', resolve, { once: true });
});
localStorage.setItem('theme', 'light');
otherTab?.localStorage.setItem('theme', 'dark');

const { key, oldValue, newValue } = await heard;
console.log(key, oldValue, newValue);
```

```output
theme light dark
```

That's how signing out in one tab can sign out the others. It isn't a lock, though. If two tabs read a list, add an item and write it back, one of the two items is lost. The **Web Locks API** prevents that. To send the other tabs a message without storing anything, use a `BroadcastChannel`.

## IndexedDB

IndexedDB is a database in the browser, with transactions and indexes. It stores a **structured clone** of each object: a deep copy in which dates, maps and files keep their type. An instance of a class loses its methods, and an object with a function in it throws a `DataCloneError`.

```ts
const opening = indexedDB.open('walks', 1);
opening.onupgradeneeded = () => opening.result.createObjectStore('walks', { keyPath: 'id' });
await new Promise((resolve) => (opening.onsuccess = resolve));

const walks = opening.result.transaction('walks', 'readwrite').objectStore('walks');
walks.put({ id: 1, day: new Date('2027-05-01'), photo: new Blob(['pixels']) });

const reading = walks.get(1);
await new Promise((resolve) => (reading.onsuccess = resolve));
console.log(reading.result.day instanceof Date, reading.result.photo.size);
```

```output
true 6
```

To keep it short, the example doesn't handle errors. Real code also needs `onerror`, or it waits forever when opening fails.

`onupgradeneeded` runs when the version number goes up, and it's the place to change the structure. The API is older than promises, so most teams use a small library around it. For whole responses from a server, there's the **Cache API**, which service workers use to make a site work offline.

## Nothing secret

Every script on the page can read all of it, except an `HttpOnly` cookie. That includes the scripts of other companies you added, and one that somebody [injected](/#/lessons/browser-xss). So a session id or a token doesn't belong in `localStorage`. The lesson on [authentication](/#/lessons/authentication) shows where it goes.

When somebody signs out, delete what you stored about them. Otherwise the next person on a shared computer finds their draft.

## Explain it

Answer out loud before you open the points: **where would you keep a theme, a half-written form, a sign-in and a thousand photos, and why?**

<details>
<summary>What a good answer covers</summary>

- The theme goes in `localStorage`: a little text that only the page needs and that should still be there next week.
- The form goes in `sessionStorage`, so that each tab has its own. If losing it would hurt, save a draft on the server.
- The sign-in goes in an `HttpOnly` cookie. The server gets it with each request, and scripts can't read it.
- The photos go in IndexedDB, because it's asynchronous, stores files and has room for them.
- Signing out clears what was stored about the person.
- Storage can be full, blocked, cleared or out of date. Check what you read, and keep anything that matters on the server.

</details>
