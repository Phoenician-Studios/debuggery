> A **cookie** is a small piece of text that a server asks the browser to keep. The browser sends it back with every later request to that site.

HTTP is stateless, so a server can't tell that two requests come from the same person. A cookie is how it finds out. The server sets it with the header `Set-Cookie`, and the browser returns it in the header `Cookie`.

## Staying signed in

A **session** is what the server remembers about one signed-in person. The cookie holds only its id: long, random and impossible to guess.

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

sessions.clear(); // Signing out, on the server.
console.log(whoIs(cookie));
```

```output
Ines
nobody we know
Max-Age=3600, Path=/, HttpOnly, Secure, SameSite=Lax
nobody we know
```

Whoever has the id is treated as Ines. That's why the rest of the header matters.

| Attribute      | What it does                                                                      | What it helps against                                                       |
| -------------- | --------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `HttpOnly`     | JavaScript on the page can't read the cookie                                      | A script that somebody injected (**cross-site scripting**, XSS) stealing it |
| `Secure`       | It's only sent over HTTPS                                                         | Somebody on the same network reading it                                     |
| `SameSite=Lax` | It isn't sent with requests that other sites start, except when you follow a link | Another site acting in your name (**cross-site request forgery**, CSRF)     |
| `Max-Age`      | The browser deletes it after this many seconds                                    | Someone using a shared computer days later                                  |

`Max-Age` is only a request to the browser. A stolen id is sent by somebody else's program, which won't delete it. That's why the server has to end the session as well, as `endsAt` does in the example.

## Cross-site request forgery

The browser adds cookies by itself. So if you're signed in to your bank, and another page sends a form to the bank's address, the bank would see your cookie and believe that it was you. That's CSRF.

`SameSite=Lax` stops that form, because the cookie stays behind. It still travels when you follow a link, so that you arrive signed in. That's one more reason why a `GET` must never change anything. So it's one layer, not the whole defense. Many sites also put a random **CSRF token** into their own forms, which another site can't know.

## Sessions or tokens

The other common way is a signed token, usually a **JWT** (JSON Web Token). It holds the facts themselves, such as the member's id and when it expires, with a signature that the server can check.

| Question                  | Session id                           | Signed token                                  |
| ------------------------- | ------------------------------------ | --------------------------------------------- |
| Where are the facts?      | On the server                        | In the token. Anyone who has it can read them |
| What does a request cost? | A lookup in the shared session store | Checking a signature, without a lookup        |
| Can you end it early?     | Yes, delete the session              | Not without a list of revoked tokens          |

Neither is safer by itself. For a website with its own server, a session cookie is the simpler choice. Tokens are useful when several services have to check who's calling. They should expire after minutes, because it's hard to take them back. The lesson on [authentication](/#/lessons/authentication) shows how a token is signed, and how to choose.

Don't keep either of them in `localStorage` if you can use an `HttpOnly` cookie. Any script on the page can read `localStorage` and send the id somewhere else. An injected script can still act in the member's name while the page is open, so preventing XSS comes first.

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
