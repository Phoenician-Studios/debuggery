> **Authentication** is checking who somebody is. **Authorization** is checking what that person is allowed to do.

Authentication comes first, usually once, when somebody signs in. Authorization comes with every request after that: may Ines open this order? An API answers `401` if it doesn't know who's asking, and `403` if it knows and the answer is no.

## Storing passwords

Never store a password. Store a **hash** of it: a value that's calculated from the password, and that can't be turned back into it. The only way is to guess. When somebody signs in, hash what they typed and compare.

An ordinary hash such as SHA-256 isn't enough. It's made to be fast, so whoever steals the table can try billions of guesses a second. A password hash needs two more things:

- **It's slow on purpose.** A fraction of a second doesn't bother the person signing in. It makes every single guess expensive.
- **It has a salt**, a random value for each person, stored next to the hash. Two people with the same password then get different hashes, and a **rainbow table**, a list of hashes prepared in advance, is no use.

```ts
const bytes = (text: string) => new TextEncoder().encode(text);

async function hash(password: string, salt: Uint8Array<ArrayBuffer>): Promise<string> {
  const key = await crypto.subtle.importKey('raw', bytes(password), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const settings = { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600_000 };
  return new Uint8Array(await crypto.subtle.deriveBits(settings, key, 256)).join(' ');
}

const newSalt = () => crypto.getRandomValues(new Uint8Array(16));
const ines = { salt: newSalt(), hash: '' };
const omar = { salt: newSalt(), hash: '' };
ines.hash = await hash('correct horse', ines.salt);
omar.hash = await hash('correct horse', omar.salt);

console.log('same password, same hash:', ines.hash === omar.hash);
console.log('Ines signs in:', (await hash('correct horse', ines.salt)) === ines.hash);
console.log('a wrong password:', (await hash('correct house', ines.salt)) === ines.hash);
```

```output
same password, same hash: false
Ines signs in: true
a wrong password: false
```

The example uses PBKDF2 because every browser has it. In a real project, use a library, and choose **Argon2id** if you can. OWASP recommends it first, then scrypt, and bcrypt only for older systems. The library also makes the salt, and compares in a way that doesn't give anything away through its timing.

A good hash protects people after the table is stolen. The sign-in page needs protection of its own. Limit how often somebody can try, for each account and each address. Offer a second factor, such as a code from an app. Best of all are **passkeys**: the person's device signs a challenge, so there's no password to guess, steal or type into a fake page.

## Staying signed in

HTTP remembers nothing, so each request has to show again who it's from. There are two usual ways:

- **A session.** The server remembers who signed in, and the browser sends a random id that stands for it. The lesson on [cookies](/#/lessons/cookies) builds one.
- **A signed token**, usually a **JWT** (JSON Web Token). The facts are in the token, and the server checks its signature.

A JWT has three parts with dots between them: a header, the facts (called **claims**) and a signature.

```ts
// base64url is base64 with three characters changed, so that it fits into an address.
const encode = (text: string) =>
  btoa(text).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
const decode = (part = '') => atob(part.replaceAll('-', '+').replaceAll('_', '/'));
const bytes = (text: string) => Uint8Array.from(text, (character) => character.charCodeAt(0));

const algorithm = { name: 'HMAC', hash: 'SHA-256' };
const secret = crypto.getRandomValues(new Uint8Array(32)); // Only the server has it.
const key = await crypto.subtle.importKey('raw', secret, algorithm, false, ['sign', 'verify']);

async function sign(claims: object): Promise<string> {
  const content = `${encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))}.${encode(JSON.stringify(claims))}`;
  const signature = new Uint8Array(await crypto.subtle.sign('HMAC', key, bytes(content)));
  return `${content}.${encode(String.fromCharCode(...signature))}`;
}

async function isGenuine(token: string): Promise<boolean> {
  const [header, claims, signature] = token.split('.');
  return crypto.subtle.verify('HMAC', key, bytes(decode(signature)), bytes(`${header}.${claims}`));
}

const token = await sign({ sub: 'ines', role: 'reader' });
const [header, claims, signature] = token.split('.');
console.log('anyone can read:', decode(claims));
console.log('genuine:', await isGenuine(token));

const forged = `${header}.${encode('{"sub":"ines","role":"admin"}')}.${signature}`;
console.log('with another role:', await isGenuine(forged));
```

```output
anyone can read: {"sub":"ines","role":"reader"}
genuine: true
with another role: false
```

The first line didn't need the key. A JWT like this is **signed, not encrypted**: nobody can change it unnoticed, and everybody who has it can read it. So never put anything secret in one.

A genuine signature isn't the end of the check. The server also has to look at the claims: that the token hasn't expired (`exp`), who issued it (`iss`), and that it was meant for this API (`aud`). And it has to decide by itself which algorithm it accepts. The header of a token comes from whoever sent it, so it can't be trusted to say how to check the token. Use a library for this too.

## The real trade-off: taking it back

An account is stolen, or somebody is fired. How fast can you lock them out?

- **With a session**, at once. Delete it, and the next request is refused. The price is a lookup for every request, in a store that all your servers can reach.
- **With a token**, not before it expires. Any server can check it without asking anyone, and for the same reason no server hears that it was withdrawn. You could keep a list of withdrawn tokens. Then there's a lookup again.

The usual compromise is two tokens. The **access token** goes with each request and lasts for minutes. The **refresh token** lasts longer, and is only used to get a new access token. That one is looked up, so it can be withdrawn. Many services also replace it each time it's used, which gives a stolen copy away. A stolen access token is then a problem for minutes, not for weeks.

For a website with its own server, a session is the simpler choice. Tokens pay off when several services have to check who's asking.

In that case, don't share one secret as the example does. Every service that can check such a token could also make one. Sign with a **private key** that only the sign-in service has, and let the others check with the **public key**. The algorithms for that have names such as `RS256` and `ES256`.

## Where the browser keeps it

Keep either one in a cookie with `HttpOnly`, `Secure` and `SameSite`. JavaScript can't read it there. In `localStorage`, any script on the page can, so a single [cross-site scripting](/#/lessons/browser-xss) hole is enough to copy the token and use it somewhere else.

The browser adds a cookie to requests by itself, so you have to think about cross-site request forgery instead. And neither place stops an injected script from sending requests while the page is open.

A phone app or another server isn't a browser, so none of this applies. It sends the token itself, in the `Authorization` header.

## Explain it

Answer out loud before you open the points: **would you use sessions or JWTs to keep people signed in, and why?**

<details>
<summary>What a good answer covers</summary>

- With a session, the facts are on the server and the browser holds a random id. With a JWT, the facts are in the token, and the server checks the signature.
- The trade-off is revoking against looking up. A session can be ended at once, and costs a lookup for each request. A JWT costs no lookup, and works until it expires.
- That's why access tokens last for minutes, together with a refresh token that can be withdrawn.
- A JWT is signed, not encrypted. Anyone who has it can read it. The server checks the signature, `exp`, `iss` and `aud`.
- In a browser, both belong in an `HttpOnly` cookie and not in `localStorage`.
- One website with its own server: sessions. Several services that check who's asking: tokens, signed with a private key, so that those services can check them and not make them.

</details>
