> **Browser storage** is the data that a page keeps on the visitor's device, so that it's still there after a reload. The main kinds are cookies, `localStorage`, `sessionStorage` and IndexedDB.

Saving a value takes one line, and at first it always works. The problems come later: the value was written by last month's version of your code, the storage is full, another tab changed it, or a script read something that it shouldn't have. Those are also the questions that help you choose between the four.

All but cookies belong to an **origin**: the scheme, the host and the port of a URL together. `https://park.example` and `https://blog.park.example` are two origins, so neither can read what the other stored. A cookie belongs to a host, on every port. With the attribute `Domain`, it belongs to a domain and all its subdomains.

| Kind             | Stays                | Room      | Holds          |
| ---------------- | -------------------- | --------- | -------------- |
| Cookie           | Until it expires     | 4 kB each | Text           |
| `localStorage`   | No expiry date       | 5 MB      | Text           |
| `sessionStorage` | Until the tab closes | 5 MB      | Text           |
| IndexedDB        | No expiry date       | Many GB   | Objects, files |

The sizes are rough, and differ between browsers. A cookie without `Max-Age` or `Expires` is a **session cookie**, which goes when the browser closes, unless the browser restores its tabs.

"No expiry date" doesn't mean forever. Visitors can clear the storage, and the browser may delete it when the disk is full. Safari deletes what scripts stored for a site if you haven't clicked or tapped there during the last seven days of using it. So treat browser storage as a copy, and keep anything that matters on the server as well.

## How to choose

- **A cookie** if the server needs the value with every request, such as the session id. It's sent every time, so keep it small. The lesson on [cookies](/#/lessons/cookies) explains its attributes.
- **`localStorage`** for a little text that only the page needs, such as the chosen theme.
- **`sessionStorage`** for something that belongs to one tab, such as a half-finished form. It survives a reload, and two tabs don't get in each other's way. Leave out passwords and card numbers.
- **IndexedDB** for a lot of data, for files, or for an app that works offline.
- **The URL** if somebody should be able to share a view or go back to it, such as a filter or a page number. It isn't storage, but it's often the better answer.

`localStorage`, `sessionStorage` and IndexedDB don't exist on a server. When a server renders the page, it can't know a theme from `localStorage`, so visitors with the dark theme see the light one for a moment. A cookie solves that, because the server gets it with the request.

## Only text

`localStorage` and `sessionStorage` turn every value into a string. A wildlife park has an audio guide on its site, which remembers the volume and whether the sound is off:

```ts
localStorage.setItem('volume', String(7));
localStorage.setItem('isMuted', String(false));

const isMuted = localStorage.getItem('isMuted');

console.log('Type of the volume:', typeof localStorage.getItem('volume'));
console.log('Checked with if (isMuted):', isMuted ? 'muted' : 'sound on');
console.log("Checked with isMuted === 'true':", isMuted === 'true' ? 'muted' : 'sound on');
console.log('Speed, which was never saved:', localStorage.getItem('speed'));
```

```output
Type of the volume: string
Checked with if (isMuted): muted
Checked with isMuted === 'true': sound on
Speed, which was never saved: null
```

The text `"false"` isn't empty, so it counts as true in a condition, and the guide would stay silent for everyone who turned the sound back on. Compare the text, or store JSON. A key that isn't there gives `null`.

## Don't trust what you read

What's in the storage was written by an older version of your code, or changed by the visitor. It can be missing, or not be JSON at all. Check it as you'd check data from a server, and have a default. The park's site saves its settings as JSON, and an older version called the theme `darkMode`:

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
  console.log(`Saved: ${saved}`);
  console.log(`Theme: ${loadSettings().theme}`);
}
```

```output
Saved: { "theme": "dark" }
Theme: dark
Saved: { "darkMode": true }
Theme: light
Saved: { "theme":
Theme: light
```

The last value was cut off. Without the check, the page would break for everyone who visited before the new release, and only for them. A reload doesn't help, because the old value is still there.

## When there's no room, or no permission

`setItem` throws a `QuotaExceededError` when the storage is full. Reading `localStorage` can throw as well, if the visitor blocks cookies and site data. Here a page saves the draft of a letter, and then a photo that's too large:

```ts
localStorage.setItem('draft', 'Dear Ms. Oduya');
try {
  localStorage.setItem('photo', 'x'.repeat(6 * 1024 * 1024));
} catch (error) {
  console.log('Threw:', error instanceof DOMException && error.name);
}
console.log('Draft:', localStorage.getItem('draft'));
console.log('Photo:', localStorage.getItem('photo'));
```

```output
Threw: QuotaExceededError
Draft: Dear Ms. Oduya
Photo: null
```

What was stored before is still there. Decide what the page does without storage. Usually it keeps working, and only forgets the setting.

Both kinds are also **synchronous**: no other code of the page runs until they're done. That's fine for a few settings. With megabytes, the page stops responding, and that's another reason to put photos in IndexedDB.

## Several tabs

All tabs of an origin share one `localStorage`. When one of them changes it, the others get a `storage` event, and the tab that made the change doesn't. The park's site uses the event to change the theme in every open tab:

```ts theme.ts
function showTheme(theme: string | null) {
  document.documentElement.dataset.theme = theme === 'dark' ? 'dark' : 'light';
}

showTheme(localStorage.getItem('theme'));

addEventListener('storage', (event) => {
  if (event.key === 'theme' || event.key === null) showTheme(event.newValue);
});
```

```ts hidden
import { open } from '../page';

const page = await open([() => `Theme: ${document.documentElement.dataset.theme}`]);
await page.step('Choose dark in another tab', () => storeInAnotherTab('theme', 'dark'));
await page.step('Sign out in another tab, which clears the storage', clearInAnotherTab);
```

```output
Open the page
  Theme: light
Choose dark in another tab
  Theme: dark
Sign out in another tab, which clears the storage
  Theme: light
```

When a tab calls `localStorage.clear()`, the key in the event is `null`, so a listener that only checks for its own key misses it. In the same way, signing out in one tab can sign out the others. The event doesn't protect you when two tabs write at the same time, however. If both read a list, add an item and write the list back, one of the two items is lost. The **Web Locks API** prevents that. To send the other tabs a message without storing anything, use a `BroadcastChannel`.

## IndexedDB

IndexedDB is a database in the browser, with transactions and indexes. It stores a **structured clone** of each object: a deep copy in which dates, maps and files keep their type. Its API is older than promises, so most teams use a small library around it. The function `done` does the same job here. The park's app saves a visit with its date and a photo, so that visitors can look at it without a connection:

```ts
function done<Result>(request: IDBRequest<Result>): Promise<Result> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

const opening = indexedDB.open('park', 1);
opening.onupgradeneeded = () => opening.result.createObjectStore('visits', { keyPath: 'id' });
const database = await done(opening);

const visits = database.transaction('visits', 'readwrite').objectStore('visits');
visits.put({ id: 1, day: new Date('2027-05-01'), photo: new Blob(['pixels']) });

const visit = await done(visits.get(1));
console.log('The day is still a Date:', visit.day instanceof Date);
console.log('Size of the photo in bytes:', visit.photo.size);
```

```output
The day is still a Date: true
Size of the photo in bytes: 6
```

`onupgradeneeded` runs when the version number goes up, and it's the place to change the structure. An instance of a class loses its methods when it's stored, and an object with a function in it throws a `DataCloneError`.

For whole responses from a server, there's the **Cache API**, which service workers use to make a site work offline.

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
