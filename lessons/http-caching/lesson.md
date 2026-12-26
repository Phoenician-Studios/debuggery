> **HTTP caching** is the reuse of a stored response, in the browser or in a server along the way, so that the same request doesn't have to go to the original server again.

No optimization makes a request as fast as not sending it. Caching a response is simple. Knowing when the copy is out of date isn't, and if you get it wrong, people see yesterday's page and you can't reach their browsers to correct it. So the server decides, and says with each response how long it may be used. It does that in the header `Cache-Control`:

| `Cache-Control`               | What it allows                                                |
| ----------------------------- | ------------------------------------------------------------- |
| `max-age=3600`                | Use the copy for an hour without asking                       |
| `no-cache`                    | Keep a copy, but ask before each use whether it's still right |
| `no-store`                    | Don't keep a copy at all                                      |
| `private`                     | Only this person's browser may keep it                        |
| `public`                      | Shared caches may keep it as well                             |
| `max-age=31536000, immutable` | Use it for a year, and don't ask even when the page reloads   |

The name `no-cache` suggests that nothing is stored, and that's not what it does. If a response must never be stored, the right value is `no-store`.

A **shared cache** sits between the server and many people. A CDN, a network of servers close to the people who use a site, is one. That's what `private` is for. Without it, somebody's account page could be stored there and shown to the next visitor.

## Asking whether it changed

When a copy is too old, the browser doesn't have to download everything again. The server can give each version of a response a label, called an **ETag**. The browser sends that label back in the header `If-None-Match`. If nothing has changed, the server responds with `304 Not Modified` and no body. This is called **revalidation**.

A museum has a page with its opening hours. The example opens it twice, changes the hours, and opens it a third time:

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
  console.log(`Response status: ${response.status}, page: ${copy.text}`);
}

await open();
await open();
page = { text: 'Open from 10 to 6', version: '"v2"' };
await open();
```

```output
Response status: 200, page: Open from 9 to 5
Response status: 304, page: Open from 9 to 5
Response status: 200, page: Open from 10 to 6
```

The second visit still needed a request, but no download. The third one got the new hours at once. In a real browser, all of this happens by itself, and you only have to send the right headers.

So `no-cache` with an ETag saves the download, and the request still has to travel to the server and back. `max-age` saves both, at the risk of showing an outdated copy.

## Long and short at the same time

You'd like the files of a site to be cached for a year, and you'd like changes to show up immediately. You can have both if the URL changes whenever the content does:

- **Scripts, styles and pictures** get a name with a hash of their content, such as `app.4f9a1c.js`, and `max-age=31536000, immutable`. New content gets a new name, so an old copy is never wrong. This is known as **cache busting**, and build tools do it for you.
- **The HTML page** keeps its URL, so it gets `no-cache`. It's small, and it names the current files.

If you cache the HTML page for a day instead, people get yesterday's page. It asks for yesterday's files, which may no longer exist, and the site is broken for everybody who visited it recently.

## Explain it

Answer out loud before you open the points: **what's the difference between no-cache and no-store, and what is an ETag for?**

<details>
<summary>What a good answer covers</summary>

- `no-store` forbids keeping a copy. `no-cache` allows it, but the copy has to be checked with the server before each use.
- An ETag is a label for one version of a response.
- The browser sends it back in `If-None-Match`. If it's still current, the server responds with `304` and no body.
- That saves the download, not the round trip. `max-age` saves both, at the risk of an outdated copy.
- Personal data gets `private` or `no-store`, so that no shared cache serves it to someone else.

</details>
