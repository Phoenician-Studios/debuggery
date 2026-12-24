> **Cross-site scripting (XSS)** is an attack in which someone gets their own code to run in your page, because the page treats their input as code instead of text.

The browser can't tell that code from yours. It can read what's on the page, change what the visitor sees, and send requests to your server as that visitor.

## How text becomes code

Somebody posts a comment with HTML in it. The page shows it in two ways.

```ts
const comment = 'Nice! <img src="nothing" onerror="stealSession()">';

const unsafe = document.createElement('p');
unsafe.innerHTML = comment;
console.log('innerHTML:', unsafe.querySelector('img')?.getAttribute('onerror'));

const safe = document.createElement('p');
safe.textContent = comment;
console.log('textContent:', safe.querySelector('img'));
console.log(safe.innerHTML);
```

```output
innerHTML: stealSession()
textContent: null
Nice! &lt;img src="nothing" onerror="stealSession()"&gt;
```

`innerHTML` reads the comment as HTML, so there's a real image in the page. It fails to load, and the browser runs its `onerror`. `textContent` only ever writes text, so the visitor sees the characters that were typed.

Searching the comment for `<script>` wouldn't help. A script added with `innerHTML` doesn't even run, but there are dozens of attributes like `onerror` that do.

## Three ways in

| Type          | Where the input is                                                                 | Who is hit                                 |
| ------------- | ---------------------------------------------------------------------------------- | ------------------------------------------ |
| **Stored**    | Saved by your server, such as a comment or a name                                  | Everyone who opens the page                |
| **Reflected** | In the request, such as a search term. The server repeats it in its response       | Whoever opens a link the attacker prepared |
| **DOM-based** | Read by your own JavaScript, for example from the address, and written to the page | Whoever opens a link the attacker prepared |

The last one can happen without the server ever seeing the input, because browsers don't send the part of an address after `#`.

## Escape it where you print it

**Escaping**, also called output encoding, replaces the characters that mean something in HTML with codes that only display them.

```ts
const codes: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};
const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (found) => codes[found] ?? found);

function safeLink(address: string): string {
  const url = URL.parse(address);
  return url && ['https:', 'http:'].includes(url.protocol) ? url.href : 'about:blank';
}

console.log(escapeHtml('<b>"Tom & Jo"</b>'));
console.log(escapeHtml('javascript:stealSession()'));
console.log(safeLink('javascript:stealSession()'));
console.log(safeLink('https://example.com/tom'));
```

```output
&lt;b&gt;&quot;Tom &amp; Jo&quot;&lt;/b&gt;
javascript:stealSession()
about:blank
https://example.com/tom
```

The second line shows the limit. A `javascript:` address has nothing to escape, and in a link's `href` it still runs when somebody clicks. What's safe depends on where the value goes. Between tags and inside a quoted attribute, escaping is enough. An address also needs a check against the protocols you allow. Never put input inside a `<script>` or an attribute such as `onclick`.

Don't write `escapeHtml` yourself in a real project. Template engines and frameworks escape by default. Do it when you print the value, not when you save it: the same name also goes into emails and JSON, where the codes would be wrong.

Sometimes people may write formatted text, and then escaping would show them their own tags. Use a **sanitizer** such as DOMPurify, which parses the HTML and keeps only the tags and attributes on its list. Browsers are getting one of their own, `setHTML()`, but not all of them have it yet.

## What React does for you

React escapes every string you put in JSX, so `<p>{comment}</p>` is safe. React 19 also refuses `javascript:` addresses in `href` and `src`. These are still up to you:

- `dangerouslySetInnerHTML`, and `innerHTML` through a ref. Both skip the escaping, so sanitize first.
- Addresses from users. React stops `javascript:`, but not a link to a fake sign-in page.
- Data that your server writes into a `<script>` for the page to start with. `JSON.stringify` doesn't escape `</script>`, so a value containing it ends your script early.

## A second layer

A **Content Security Policy** (CSP) is a response header that tells the browser which scripts may run. The strict kind looks like `script-src 'nonce-…'`. The nonce is a random value that's new in every response, and only a script tag with the same value runs. The browser then refuses scripts that somebody injected, and attributes such as `onerror` as well.

It limits the damage when you've missed a spot. It doesn't fix that spot, so escaping comes first. The same goes for `HttpOnly` [cookies](/#/lessons/cookies): the injected code can't read the session, but it can still send requests with it.

## Explain it

Answer out loud before you open the points: **what is cross-site scripting, and how do you prevent it?**

<details>
<summary>What a good answer covers</summary>

- An attacker's input runs as code in your page, with everything that the signed-in visitor may do.
- It's stored on the server, reflected from the request, or DOM-based, where the page's own JavaScript writes it.
- The main defense is to escape on output, for the place where the value goes. Frameworks do that by default.
- The gaps are `innerHTML`, `dangerouslySetInnerHTML` and addresses such as `javascript:`. Sanitize HTML that users write, and check the protocol of their links.
- A Content Security Policy and `HttpOnly` cookies limit the damage. They don't remove the bug.

</details>
