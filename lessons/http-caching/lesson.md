> **HTTP caching** keeps a copy of a response, in the browser or in a server along the way, so that the same request can be answered without asking the original server.

The fastest request is the one you don't send. But a copy can be out of date, so the server says with each response how long it may be used. It does that in a header, `Cache-Control`.

| `Cache-Control`               | What it allows                                                  |
| ----------------------------- | --------------------------------------------------------------- |
| `max-age=3600`                | Use the copy for an hour without asking                         |
| `no-cache`                    | Keep a copy, but ask before each use whether it's still right   |
| `no-store`                    | Don't keep a copy at all                                        |
| `private`                     | Only this person's browser may keep it                          |
| `public`                      | Shared caches may keep it as well                               |
| `max-age=31536000, immutable` | Use it for a year, and don't even ask when the page is reloaded |

`no-cache` is the one that people get wrong. It doesn't mean "don't cache". That's `no-store`.

A **shared cache** sits between many people and the server. A CDN, a network of servers close to the people who use a site, is one. That's why `private` matters: an account page in a shared cache could be shown to somebody else.

## Asking whether it changed

When a copy is too old, the browser doesn't have to download everything again. The server can give each version of a response a label, called an **ETag**. The browser sends the label back in `If-None-Match`, and the server answers `304 Not Modified`, without a body, if nothing changed. That's called **revalidation**.

```ts
let page = { text: 'Open from 9 to 5', version: '"v1"' };

function server(request: Request): Response {
  const headers = { ETag: page.version, 'Cache-Control': 'no-cache' };
  if (request.headers.get('If-None-Match') === page.version) {
    return new Response(null, { status: 304, headers });
  }
  return new Response(page.text, { headers });
}

let copy = { text: '', etag: '' };
async function open(): Promise<void> {
  const headers = { 'If-None-Match': copy.etag };
  const response = server(new Request('https://museum.example/hours', { headers }));
  if (response.status !== 304) {
    copy = { text: await response.text(), etag: response.headers.get('ETag') ?? '' };
  }
  console.log(response.status, copy.text);
}

await open();
await open();
page = { text: 'Open from 10 to 6', version: '"v2"' };
await open();
```

```output
200 Open from 9 to 5
304 Open from 9 to 5
200 Open from 10 to 6
```

The second visit costs a request, but no download. The third gets the new text at once. In a real browser, all of this happens by itself. You only have to send the right headers.

## Long and short at the same time

You'd like files to be cached for a year, and changes to show up immediately. The way to have both is to change the address when the content changes.

- Scripts, styles and pictures get a name with a hash of their content, such as `app.4f9a1c.js`, and `max-age=31536000, immutable`. New content gets a new name, so an old copy is never wrong. This is known as **cache busting**, and build tools do it for you.
- The HTML page keeps its address, so it gets `no-cache`. It's small, and it names the current files.

If you do it the other way around, and cache the page for a day, people get yesterday's page. It asks for yesterday's files, which may be gone.

## Explain it

Answer out loud before you open the points: **what's the difference between no-cache and no-store, and what is an ETag for?**

<details>
<summary>What a good answer covers</summary>

- `no-store` forbids keeping a copy. `no-cache` allows it, but the copy has to be checked with the server before each use.
- An ETag is a label for one version of a response.
- The browser sends it back in `If-None-Match`. If it's still current, the server answers `304` without a body.
- That saves the download, not the round trip. `max-age` saves both, at the risk of an outdated copy.
- Personal data gets `private` or `no-store`, so that no shared cache serves it to someone else.

</details>
