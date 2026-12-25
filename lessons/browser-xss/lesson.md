> **Cross-site scripting (XSS)** is an attack in which someone gets their own code to run in your page, because the page treats their input as code instead of text.

The browser can't tell that code from yours. It can read what's on the page, change what the visitor sees, and send requests to your server as that visitor. The attacker needs only one place where you print input the wrong way, and most apps print input on every page.

## How text becomes code

Visitors can write in the guest book of a wildlife park, and the page shows each entry:

```html guestbook.html
<h2>Guest book</h2>
<p class="entry"></p>
```

```ts guestbook.ts
export function showEntry(text: string) {
  const entry = document.querySelector('.entry');
  if (entry) entry.innerHTML = text;
}
```

```ts hidden
import { note, open, words } from '../page';
import { showEntry } from './guestbook';

Object.assign(globalThis, { stealSession: () => note('Called', 'stealSession()') });

const attack = 'Lovely otters! <img src="nothing" onerror="stealSession()">';
const page = await open([words('Entry', '.entry')]);
await page.step(`Show the entry: ${attack}`, async () => {
  showEntry(attack);
  const image = document.querySelector('.entry img');
  if (image) await new Promise((failed) => image.addEventListener('error', failed));
});
```

```output
Open the page
  Entry: (empty)
Show the entry: Lovely otters! <img src="nothing" onerror="stealSession()">
  Called: stealSession()
  Entry: Lovely otters!
```

Somebody added an image to their entry. `innerHTML` reads the text as HTML, so there's a real image on the page now. It fails to load, and the browser runs the code in its `onerror`. This happens to everyone who opens the guest book, and all they see is "Lovely otters!".

`textContent` only ever writes text:

```diff guestbook.ts
 export function showEntry(text: string) {
   const entry = document.querySelector('.entry');
-  if (entry) entry.innerHTML = text;
+  if (entry) entry.textContent = text;
 }
```

```output
Open the page
  Entry: (empty)
Show the entry: Lovely otters! <img src="nothing" onerror="stealSession()">
  Entry: Lovely otters! <img src="nothing" onerror="stealSession()">
```

Visitors now see exactly what was typed, and nothing runs. Searching the text for `<script>` wouldn't have helped. A script added with `innerHTML` doesn't even run, but there are dozens of attributes like `onerror` that do.

## Three ways in

| Type          | Where the input is                                                              | Who is hit                                 |
| ------------- | ------------------------------------------------------------------------------- | ------------------------------------------ |
| **Stored**    | Saved by your server, such as an entry in a guest book                          | Everyone who opens the page                |
| **Reflected** | In the request, such as a search term, which the server repeats in its response | Whoever opens a link the attacker prepared |
| **DOM-based** | Read by your own JavaScript, for example from the URL, and written to the page  | Usually whoever opens such a link          |

A DOM-based attack can happen without the server ever seeing the input, because browsers don't send the part of a URL after `#`.

## Escape where you print

When the HTML is put together on a server, the same protection is called **escaping**, or output encoding. It replaces the characters that mean something in HTML (`&`, `<`, `>`, `"` and `'`) with codes that only display them, so `<img>` becomes `&lt;img&gt;`. Template engines and frameworks do it by default, and theirs is better tested than one you write yourself.

Escape when you print a value, not when you save it. The same name also goes into emails and JSON, where the codes would be wrong.

What's safe also depends on where the value goes. Between tags, and in a quoted attribute such as `title`, escaping is enough. A URL needs more. Guests of the park can add the address of their website, and one of them enters code instead:

```html website.html
<p>Ada, <a class="website">my website</a></p>
```

```ts website.ts
export function linkTo(address: string) {
  const link = document.querySelector<HTMLAnchorElement>('.website');
  if (link) link.href = address;
}
```

```ts hidden
import { note, open } from '../page';
import { linkTo } from './website';

Object.assign(globalThis, { stealSession: () => note('Called', 'stealSession()') });

const link = document.querySelector<HTMLAnchorElement>('.website');
const page = await open([() => `Link goes to: ${link?.href || 'nowhere'}`]);
for (const address of ['https://ada.example', 'javascript:stealSession()']) {
  await page.step(`Enter ${address}`, async () => linkTo(address));
}
await page.click('my website');
```

```output
Open the page
  Link goes to: nowhere
Enter https://ada.example
  Link goes to: https://ada.example/
Enter javascript:stealSession()
  Link goes to: javascript:stealSession()
Click "my website"
  Called: stealSession()
```

There was nothing to escape in that address, and it still runs when somebody clicks. Only allow the protocols that you expect, and leave the link without an address otherwise, so that it goes nowhere:

```diff website.ts
   const link = document.querySelector<HTMLAnchorElement>('.website');
-  if (link) link.href = address;
+  const url = URL.parse(address);
+  if (url && ['https:', 'http:'].includes(url.protocol)) link?.setAttribute('href', url.href);
+  else link?.removeAttribute('href');
 }
```

```output
Open the page
  Link goes to: nowhere
Enter https://ada.example
  Link goes to: https://ada.example/
Enter javascript:stealSession()
  Link goes to: nowhere
Click "my website"
  (nothing happens)
```

Never put input into a `<script>`, or into an attribute that the browser reads as something other than text, such as `onclick` (code), `style` (CSS) and `srcdoc` (a whole page).

Sometimes people may write formatted text, and escaping would show them their own tags. Use a **sanitizer** such as DOMPurify, which parses the HTML and keeps only the tags and attributes on its list. Browsers are getting one of their own, `setHTML()`, but not every browser has it yet.

## What React does for you

React escapes every string you put in JSX, so `<p>{comment}</p>` is safe. React 19 also refuses `javascript:` addresses in `href` and `src`. The rest is up to you:

- **`dangerouslySetInnerHTML`**, and `innerHTML` through a ref. Both skip the escaping, so sanitize first.
- **Addresses from users.** React stops `javascript:`, but not a link to a fake sign-in page.
- **Data that your server writes into a `<script>`** for the page to start with. `JSON.stringify` doesn't escape `</script>`, so a value containing it ends your script early. Write every `<` in that JSON as `\u003c`, which means the same to JavaScript.

## A second layer

A **Content Security Policy** (CSP) is a response header that tells the browser which scripts may run. A strict one looks like `script-src 'nonce-…'`. The nonce is a random value that's new in every response, and only a script tag with the same value runs. The browser then refuses an injected script tag, a `javascript:` link and attributes such as `onerror`, so both attacks above would have failed. It can't help when input ends up inside a script that has the nonce.

A CSP limits the damage when you've missed a place, and that place still needs its fix. The same goes for `HttpOnly` [cookies](/#/lessons/cookies): the injected code can't read the session, but it can still send requests with it. A token in `localStorage` has no such protection, and any script on the page can copy it.

## XSS or CSRF

In cross-site request forgery (CSRF), another website makes the visitor's browser send a request to yours. It runs no code in your page and can't read the answer. XSS does both, so it also gets around most protection against CSRF: the injected code can read the secret token and send it along.

## Explain it

Answer out loud before you open the points: **what is cross-site scripting, and how do you prevent it?**

<details>
<summary>What a good answer covers</summary>

- An attacker's input runs as code in your page, with everything that the signed-in visitor may do.
- It's stored on the server, reflected from the request, or DOM-based, where the page's own JavaScript writes it.
- The main defense is to escape on output, for the place where the value goes. Frameworks do that by default.
- The gaps are `innerHTML`, `dangerouslySetInnerHTML` and addresses such as `javascript:`. Sanitize HTML that users write, and check the protocol of their links.
- CSRF only sends a request from another site. XSS runs inside yours, so it can also read.
- A Content Security Policy and `HttpOnly` cookies limit the damage. They don't remove the bug.

</details>
