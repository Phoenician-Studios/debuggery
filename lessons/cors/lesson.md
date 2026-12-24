> **CORS**, cross-origin resource sharing, is how a server tells browsers which other origins, such as `https://cinema.example`, may read its responses. Without that permission, the browser keeps the response from the page.

It exists because of an older rule, the **same-origin policy**: JavaScript from one origin can't read data from another. Otherwise any page that you open could load your mail with your cookies and read it. CORS is a way to make exceptions.

## What counts as another origin

An **origin** is the scheme, the host and the port together. If one of them differs, it's another origin.

```ts
const page = 'https://cinema.example';

for (const address of [
  'https://cinema.example/api/films',
  'https://api.cinema.example/films',
  'http://cinema.example/api/films',
  'https://cinema.example:8443/films',
]) {
  const { origin } = new URL(address);
  console.log(origin === page ? 'same ' : 'other', address);
}
```

```output
same  https://cinema.example/api/films
other https://api.cinema.example/films
other http://cinema.example/api/films
other https://cinema.example:8443/films
```

So a page on `localhost:5173` and a server on `localhost:8080` are two origins. That's why many people first meet CORS on their own computer.

## The server gives permission

The browser adds an `Origin` header to the request. The server decides, and answers with `Access-Control-Allow-Origin`. The browser compares the two, and gives the page the response only if they fit.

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

`Vary: Origin` tells caches that the response depends on who asked. Send it with a refusal too, or a cache may hand that refusal to a site you do allow. For data that anyone may read, the answer can simply be `*`.

If the page sends cookies along, with `credentials: 'include'`, then `*` isn't enough. The server has to name the origin and add `Access-Control-Allow-Credentials: true`. Never do that for every origin that asks. It would let any website read what your users can see.

## The request before the request

For some requests, the browser asks first. It sends an `OPTIONS` request, called a **preflight**, and sends the real one only if the answer allows it. That happens for methods such as `PUT`, `PATCH` and `DELETE`, for headers such as `Authorization`, and for a body marked as `application/json`.

The server allows them with `Access-Control-Allow-Methods` and `Access-Control-Allow-Headers`. `Access-Control-Max-Age` lets the browser remember the answer, so it doesn't ask each time.

A plain `GET`, or a form sent with `POST`, has no preflight. The request arrives and does its work, and the page just can't read the response. So CORS doesn't protect a server from being called.

## When it goes wrong

The page only gets a `TypeError`, such as "Failed to fetch". The reason is in the browser's console.

- **Fix it on the server.** The headers belong in the response. Adding them to your request does nothing except cause a preflight.
- **`mode: 'no-cors'` isn't a fix.** The error goes away, and you get a response that you can't read.
- **It works in curl?** That's normal. The rule is enforced by browsers, to protect the people who use them. Other programs don't have it.
- **Check for another error first.** If the server crashes and its error page has no CORS headers, the console shows a CORS error for what is really a `500`.
- **Or avoid it.** Serve the page and the API from the same origin. In development, let the dev server pass requests on to the API, which is called a **proxy**.

## Explain it

Answer out loud before you open the points: **your page gets a CORS error. What does that mean, and how do you fix it?**

<details>
<summary>What a good answer covers</summary>

- The page asked a different origin: another scheme, host or port.
- The same-origin policy stops scripts from reading such responses, unless the server allows it.
- The fix is on the server: `Access-Control-Allow-Origin` with this origin, and the methods and headers that the request uses.
- Some requests are preceded by a preflight, an `OPTIONS` request, which the server has to answer too.
- CORS protects the person using the browser. It isn't access control for your API, because other programs ignore it.

</details>
