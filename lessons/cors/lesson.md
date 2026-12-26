> **CORS**, cross-origin resource sharing, is the mechanism by which a server tells browsers which other origins, such as `https://cinema.example`, may read its responses. Without that permission, the browser doesn't let the page read the response.

Most developers meet CORS as a red error in the console, and look for a way to switch it off. It's easier to fix once you know what it protects. An older rule, the **same-origin policy**, says that JavaScript from one origin can't read data from another. Without that rule, any page that you open could load your mail with your cookies and read it. CORS is how a server makes exceptions.

## What counts as another origin

An **origin** is the scheme, the host and the port together. If one of them differs, it's another origin. This program compares four URLs with the page of a cinema:

```ts
const page = 'https://cinema.example';

for (const url of [
  'https://cinema.example/api/films',
  'https://api.cinema.example/films',
  'http://cinema.example/api/films',
  'https://cinema.example:8443/films',
]) {
  const { origin } = new URL(url);
  console.log(origin === page ? 'same ' : 'other', url);
}
```

```output
same  https://cinema.example/api/films
other https://api.cinema.example/films
other http://cinema.example/api/films
other https://cinema.example:8443/films
```

So a page on `localhost:5173` and a server on `localhost:8080` have different origins too. That's why the error often appears on the first day of a project.

## The server gives permission

The browser adds an `Origin` header to the request. The server decides, and responds with the header `Access-Control-Allow-Origin`. The browser compares the two, and lets the page read the response only if they match. This server allows two websites:

```ts
const allowed = new Set(['https://cinema.example', 'https://tickets.example']);

function corsHeaders(origin: string): Record<string, string> {
  const headers = { Vary: 'Origin' };
  if (!allowed.has(origin)) return headers;
  return { ...headers, 'Access-Control-Allow-Origin': origin };
}

console.log(corsHeaders('https://tickets.example'));
console.log(corsHeaders('https://somebody-else.example'));
```

```output
{
  Vary: 'Origin',
  'Access-Control-Allow-Origin': 'https://tickets.example'
}
{ Vary: 'Origin' }
```

`Vary: Origin` tells caches that the response depends on who asked. Send it with a refusal too, or a cache may hand that refusal to a website that you do allow. For data that anybody may read, the header can simply be `*`.

If the page sends cookies along, with `credentials: 'include'`, `*` isn't enough. The server has to name the origin and add `Access-Control-Allow-Credentials: true`. Never do that for every origin that asks, because any website could then read what your users can see.

## The request before the request

For some requests, the browser asks for permission first. It sends an `OPTIONS` request, called a **preflight**, and sends the real one only if the response allows it. That happens for methods such as `PUT`, `PATCH` and `DELETE`, for headers such as `Authorization`, and for a body marked as `application/json`.

The server responds with `Access-Control-Allow-Methods` and `Access-Control-Allow-Headers`. With `Access-Control-Max-Age`, the browser caches that response and doesn't ask each time.

A plain `GET`, or an ordinary form sent with `POST`, has no preflight. The request arrives and does its work, and the page just can't read the response. So CORS doesn't protect a server from being called.

## When it goes wrong

Your code only gets a `TypeError`, such as "Failed to fetch". The reason is in the browser's console.

- **Fix it on the server.** The headers belong in the response. If you add them to your request, the only effect is a preflight.
- **Don't use `mode: 'no-cors'`.** The error goes away, and you get a response that you can't read.
- **Don't trust a test with curl.** It works there, because the rule is enforced by browsers, to protect the people who use them. Other programs don't have it.
- **Check for another error first.** If the server crashes and its error page has no CORS headers, the console shows a CORS error for what is really a `500`.
- **Consider avoiding it.** If the page and the API are served from the same origin, there's nothing to allow. In development, let the dev server pass requests on to the API, which is called a **proxy**.

## Explain it

Answer out loud before you open the points: **your page gets a CORS error. What does that mean, and how do you fix it?**

<details>
<summary>What a good answer covers</summary>

- The page asked a different origin: another scheme, host or port.
- The same-origin policy stops scripts from reading such responses, unless the server allows it.
- The fix is on the server: `Access-Control-Allow-Origin` with this origin, and the methods and headers that the request uses.
- Some requests are preceded by a preflight, an `OPTIONS` request, which the server has to handle too.
- CORS protects the person using the browser. It isn't access control for your API, because other programs ignore it.

</details>
