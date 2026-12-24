> **HTTP** is the protocol, the agreed set of rules, that browsers and servers use to talk. The client sends a **request**, and the server sends back one **response**.

HTTP is **stateless**: each request stands on its own, and the server doesn't have to remember the one before. Whatever it needs to know has to be in the request.

## What's in them

| Part        | In a request                            | In a response                      |
| ----------- | --------------------------------------- | ---------------------------------- |
| First       | A method and an address: `GET /books/7` | A status code: `200`               |
| **Headers** | Facts about it, such as who's asking    | Facts about it, such as its format |
| **Body**    | Data to send, if there is any           | The page, the JSON or the picture  |

JavaScript has a class for each of the two, and `fetch` takes one and gives you the other.

```ts
const request = new Request('https://library.example/books?author=Woolf', {
  headers: { Accept: 'application/json' },
});
const { pathname, searchParams } = new URL(request.url);

console.log(request.method, pathname);
console.log(searchParams.get('author'));
console.log(request.headers.get('accept'));
```

```output
GET /books
Woolf
application/json
```

## Methods

The method says what the request wants.

| Method   | It asks the server to                   | Safe | Idempotent |
| -------- | --------------------------------------- | ---- | ---------- |
| `GET`    | Send something                          | Yes  | Yes        |
| `POST`   | Process this, often to create something | No   | No         |
| `PUT`    | Replace what's at this address          | No   | Yes        |
| `PATCH`  | Change a part of it                     | No   | No         |
| `DELETE` | Remove it                               | No   | Yes        |

A method is **safe** when it only reads. It's **idempotent** when sending the request several times has the same effect as sending it once. That decides what happens after a lost connection: a `GET`, `PUT` or `DELETE` can be sent again without asking anyone. A `POST` might create a second order.

These are promises that you have to keep. Nothing stops a server from deleting something on a `GET`, until a search engine follows all the links.

## Status codes

The first digit tells you most of it: 2 means it worked, 3 means look somewhere else, 4 means the request was wrong, and 5 means the server failed.

| Code                        | What it means                                                  |
| --------------------------- | -------------------------------------------------------------- |
| `200` OK                    | It worked                                                      |
| `201` Created               | It worked, and there's something new                           |
| `204` No Content            | It worked, and there's nothing to send                         |
| `301` Moved Permanently     | Use the new address from now on                                |
| `304` Not Modified          | The copy you already have is still right                       |
| `400` Bad Request           | The server can't make sense of the request                     |
| `401` Unauthorized          | You haven't said who you are, or the server doesn't believe it |
| `403` Forbidden             | The server knows who you are, and you may not do this          |
| `404` Not Found             | There's nothing here, or you aren't allowed to know            |
| `409` Conflict              | It doesn't fit the current state, such as a name already taken |
| `422` Unprocessable Content | The format is right, but the content isn't                     |
| `429` Too Many Requests     | Slow down                                                      |
| `500` Internal Server Error | Something in the server broke                                  |
| `502` Bad Gateway           | A server in between got a bad answer from the one behind it    |
| `503` Service Unavailable   | The server can't take requests right now                       |
| `504` Gateway Timeout       | A server in between got no answer in time                      |

Interviewers like to ask about `401` and `403`. The name of `401` is misleading: it's about **authentication**, who you are. `403` is about **authorization**, what you may do. Signing in can help with the first, not with the second.

## fetch doesn't fail when the server says no

`fetch` rejects its promise only when it gets no response at all, for example without a connection. A `404` or a `500` is a response, so you have to check for it.

```ts
// Stands in for fetch, with a server that doesn't have the book.
const fakeFetch = async (_address: string) =>
  new Response(JSON.stringify({ message: 'No book 99' }), { status: 404 });

const response = await fakeFetch('/books/99');
const book = await response.json();
console.log('title:', book.title);

if (!response.ok) console.log(`failed with ${response.status}`);
```

```output
title: undefined
failed with 404
```

Without the check, the error message is treated as a book, and somewhere later a title is `undefined`. `response.ok` is true for the codes from 200 to 299.

## Explain it

Answer out loud before you open the points: **what does idempotent mean, and which HTTP methods are?**

<details>
<summary>What a good answer covers</summary>

- Sending the request several times has the same effect on the server as sending it once.
- `GET`, `PUT` and `DELETE` are idempotent. `POST` isn't, and `PATCH` isn't guaranteed to be.
- It's about the effect, not the response: the second `DELETE` may answer `404`.
- It matters for retries. After a timeout, the client can't know whether the first request arrived.
- To make a `POST` safe to retry, send an idempotency key that the server remembers.

</details>
