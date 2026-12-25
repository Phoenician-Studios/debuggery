> A **cookie** is a small piece of text that a server asks the browser to keep. The browser sends it back with every later request to that site.

HTTP is stateless, so a server can't tell that two requests come from the same person. A cookie is how it finds out, and most websites use one to keep you signed in. That also makes it worth stealing, because whoever has the cookie is you, as far as the server can tell. Most of this lesson is about preventing that.

The server sets a cookie with the header `Set-Cookie`, and the browser returns it in the header `Cookie`.

## Staying signed in

A **session** is what the server remembers about one signed-in person. The cookie holds only the id of the session, which is long, random and impossible to guess. In this example, Ines signs in to a library, and then signs out:

```ts
const hour = 60 * 60 * 1000;
const sessions = new Map<string, { member: string; endsAt: number }>();

function signIn(member: string): string {
  const id = crypto.randomUUID();
  sessions.set(id, { member, endsAt: Date.now() + hour });
  return `session=${id}; Max-Age=3600; Path=/; HttpOnly; Secure; SameSite=Lax`;
}

function whoIs(cookie: string): string {
  const session = sessions.get(cookie.replace('session=', ''));
  return session && session.endsAt > Date.now() ? session.member : 'nobody we know';
}

const setCookie = signIn('Ines');
const [cookie = '', ...attributes] = setCookie.split('; ');
console.log(whoIs(cookie));
console.log(whoIs('session=1'));
console.log(attributes.join(', '));

sessions.delete(cookie.replace('session=', '')); // Signing out, on the server.
console.log(whoIs(cookie));
```

```output
Ines
nobody we know
Max-Age=3600, Path=/, HttpOnly, Secure, SameSite=Lax
nobody we know
```

Somebody who guessed the id 1 got nothing. After Ines signed out, the same cookie was worthless, because the session on the server was gone. If signing out only deleted the cookie, a stolen copy of it would still work.

The attributes after the id tell the browser how to protect it:

| Attribute      | What it does                                               | What it helps against                          |
| -------------- | ---------------------------------------------------------- | ---------------------------------------------- |
| `HttpOnly`     | JavaScript on the page can't read the cookie               | An injected script that steals it              |
| `Secure`       | It's only sent over HTTPS                                  | Somebody on the same network who reads it      |
| `SameSite=Lax` | It isn't sent with most requests that other websites start | Another website that acts in your name         |
| `Max-Age`      | The browser deletes it after this many seconds             | Somebody who uses a shared computer days later |

`Max-Age` is only a request to the browser. Somebody who stole the id sends it with a program of their own, which won't delete anything. That's why the server has to end the session as well, as `endsAt` does in the example.

An injected script is the work of **cross-site scripting**, or XSS, in which a stranger's code runs in your page. `HttpOnly` keeps it from copying the session id. It can still send requests in the member's name while the page is open, so preventing [XSS](/#/lessons/browser-xss) comes first.

## Cross-site request forgery

The browser adds cookies to requests by itself, and it doesn't ask who started them. Imagine that you're signed in to your bank, and you open another website. That page contains a hidden form, and sends it to the bank. The bank sees your cookie and believes that the request came from you. This is called **cross-site request forgery**, or CSRF.

`SameSite=Lax` stops that form, because the browser leaves the cookie out. It does send the cookie when you follow a link, so that you arrive signed in. A `GET` must therefore never change anything.

Many websites add a second layer. They put a random **CSRF token** into their own forms and turn down any request without it, because another website can't know the value.

## Sessions or tokens

The other common way to keep somebody signed in is a signed token, usually a **JWT** (JSON Web Token). It holds the facts itself, such as the member's id and when it expires, together with a signature that the server can check. The server needs no lookup, and in return, it can't easily end such a sign-in early.

For a website with its own server, a session cookie is the simpler choice. The lesson on [authentication](/#/lessons/authentication) shows how a token is signed, and how to choose between the two.

## Explain it

Answer out loud before you open the points: **how does a website keep you signed in, and how do you protect that?**

<details>
<summary>What a good answer covers</summary>

- After sign-in, the server stores a session and sends its random id in a cookie. The browser returns it with each request.
- `HttpOnly` keeps scripts away from it, `Secure` limits it to HTTPS, and `SameSite` keeps it out of most requests that other sites start.
- XSS runs a stranger's script in your page. CSRF makes your browser send a request that you didn't intend.
- A JWT carries signed facts, so the server needs no lookup. It's hard to revoke before it expires.
- Signing out has to delete the session on the server, not just the cookie.

</details>
