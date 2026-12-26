> **HTTP** is the protocol, an agreed set of rules, that browsers and servers use to communicate. The client sends a **request**, and the server sends back one **response**.

Every page, picture and API call on the web travels this way. You can work for a long time with only `GET`, `POST` and `200`, and the rest looks like a formality. It isn't, because browsers, caches and other people's code act on it. A browser may repeat a `GET` on its own, for example, and it won't do that with a `POST`.

HTTP is **stateless**, which means that each request stands on its own. The server doesn't have to remember the one before it, so whatever it needs to know has to be in the request.

## Requests and responses

Both have the same three parts:

| Part        | In a request                            | In a response                           |
| ----------- | --------------------------------------- | --------------------------------------- |
| First line  | The method and the path: `GET /books/7` | A status code: `200`                    |
| **Headers** | Details, such as the format you'd like  | Details, such as the format of the body |
| **Body**    | Data to send, if there is any           | The page, the JSON or the picture       |

JavaScript has the classes `Request` and `Response` for them. `fetch` takes a request, or just a URL, and gives you the response. This is a request to a library, for the books of one author:

```ts
const request = new Request('https://library.example/books?author=Woolf', {
  headers: { Accept: 'application/json' },
});
const { pathname, searchParams } = new URL(request.url);

console.log('Request:', request.method, pathname);
console.log('Query parameter author:', searchParams.get('author'));
console.log('Request header Accept:', request.headers.get('accept'));
```

```output
Request: GET /books
Query parameter author: Woolf
Request header Accept: application/json
```

The part after the `?` holds the **query parameters**, which usually filter or sort what you get.

## Methods

The method says what the request wants to do with the **resource**, which is whatever the URL identifies, such as a book or a list of books:

| Method   | It asks the server to                   | Safe | Idempotent |
| -------- | --------------------------------------- | ---- | ---------- |
| `GET`    | Send the resource                       | Yes  | Yes        |
| `POST`   | Process this, often to create something | No   | No         |
| `PUT`    | Replace the resource                    | No   | Yes        |
| `PATCH`  | Change a part of it                     | No   | No         |
| `DELETE` | Remove it                               | No   | Yes        |

A method is **safe** if it only reads. It's **idempotent** if sending the request several times has the same effect on the server as sending it once. The responses may differ: a second `DELETE` can return `404`, and the book is gone either way.

This matters as soon as a connection breaks. After a timeout, the client can't know whether its request arrived. A `GET`, `PUT` or `DELETE` can simply be sent again. A second `POST` might create a second order. To make a `POST` safe to repeat, the client sends an **idempotency key**, a random id that the server remembers, so that it recognizes the same order when it comes again.

The server has to keep these promises itself, because nothing enforces them. If a `GET` deletes something, it works until a search engine follows all the links.

## Status codes

The first digit tells you most of it. 2 means that it worked, 3 means that you should look somewhere else, 4 means that the request was wrong, and 5 means that the server failed.

| Code                        | What it means                                                      |
| --------------------------- | ------------------------------------------------------------------ |
| `200` OK                    | It worked                                                          |
| `201` Created               | It worked, and there's a new resource                              |
| `204` No Content            | It worked, and there's nothing to send                             |
| `301` Moved Permanently     | Use the new URL from now on                                        |
| `304` Not Modified          | The copy you already have is still right                           |
| `400` Bad Request           | The server can't make sense of the request                         |
| `401` Unauthorized          | You haven't said who you are, or the server doesn't believe it     |
| `403` Forbidden             | The server knows who you are, and you may not do this              |
| `404` Not Found             | There's nothing here, or you aren't allowed to know                |
| `409` Conflict              | It doesn't fit the current state, such as a name already taken     |
| `422` Unprocessable Content | The format is right, but the content isn't                         |
| `429` Too Many Requests     | Slow down                                                          |
| `500` Internal Server Error | Something in the server broke                                      |
| `502` Bad Gateway           | A server in between got an invalid response from the one behind it |
| `503` Service Unavailable   | The server can't take requests right now                           |
| `504` Gateway Timeout       | A server in between got no response in time                        |

`401` and `403` are often mixed up. The name of `401` is misleading, because it's about **authentication**, who you are. `403` is about **authorization**, what you may do. Signing in can help with the first and not with the second.

## fetch doesn't fail when the server says no

`fetch` rejects its promise when it has no response to give you: there's no connection, the request was aborted, or [CORS](/lessons/cors) keeps the page from reading it. A `404` or a `500` is a response, so you have to check for it yourself. This program loads book 99 and prints its title, and the library has no such book:

```ts
// Stands in for fetch, with a server that doesn't have the book.
const fakeFetch = async (_url: string) =>
  new Response(JSON.stringify({ message: 'No book 99' }), { status: 404 });

const response = await fakeFetch('/books/99');
const book = await response.json();
console.log('Title of the book:', book.title);

if (!response.ok) console.log('Response status:', response.status);
```

```output
Title of the book: undefined
Response status: 404
```

The code treated the error message as a book, and printed `undefined` as its title. In a real application, that shows up much later, on some other screen. Check `response.ok` before you read the body. It's true for the codes from 200 to 299.

## Explain it

Answer out loud before you open the points: **what does idempotent mean, and which HTTP methods are?**

<details>
<summary>What a good answer covers</summary>

- Sending the request several times has the same effect on the server as sending it once.
- `GET`, `PUT` and `DELETE` are idempotent. `POST` isn't, and `PATCH` isn't guaranteed to be.
- It's about the effect, not the response: the second `DELETE` may return `404`.
- It matters for retries. After a timeout, the client can't know whether the first request arrived.
- To make a `POST` safe to retry, send an idempotency key that the server remembers.

</details>
