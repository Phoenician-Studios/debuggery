> **Authentication** is the process of checking who somebody is. **Authorization** is the process of checking what that person is allowed to do.

People mix the two up, partly because the words are so similar, and the mistake has consequences. An API that only checks whether you're signed in will show you anybody's order if you change the number in the URL.

Authentication usually happens once, when somebody signs in. Authorization has to happen for every request after that: may Ines open this order? An API returns `401` if it doesn't know who's asking, and `403` if it knows and the answer is no.

## Storing passwords

Databases get stolen, so never store a password. Store a **hash** of it, which is a value that's calculated from the password and can't be turned back into it. When somebody signs in, hash what they typed and compare the two. A thief who has the hashes can only guess passwords, hash each guess, and look for a match.

An ordinary hash such as SHA-256 makes that too easy. It's built to be fast, so a thief can try billions of guesses a second. A password hash needs two more properties:

- **It's slow on purpose.** A fraction of a second doesn't bother the person who signs in, and it makes every single guess expensive.
- **It has a salt**, a random value for each person that's stored next to the hash. Two people with the same password then have different hashes, and a **rainbow table**, a list of hashes prepared in advance, is no use.

Here, Ines and Omar have chosen the same password:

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

The example uses PBKDF2 because every browser has it. In a real project, use a library, and choose **Argon2id** if you can. OWASP recommends it first, then scrypt, and bcrypt only for older systems. The library also creates the salt, and compares in a way that gives nothing away through its timing.

A good hash protects people after the table has been stolen. The sign-in page needs protection of its own:

- Limit how often somebody can try, for each account and for each IP address.
- Offer a second factor, such as a code from an app. This is called multi-factor authentication.
- Best of all, offer **passkeys**. The person's device signs a challenge, so there's no password to guess, steal or type into a fake page.

## Staying signed in

HTTP is stateless, so each request has to show again who it's from. There are two usual ways:

- **A session.** The server remembers who signed in, and the browser sends a random id that stands for it. The lesson on [cookies](/lessons/cookies) builds one.
- **A signed token**, usually a **JWT** (JSON Web Token). The facts are in the token, and the server checks its signature.

A JWT has three parts with dots between them: a header, the facts, which are called **claims**, and a signature. This example signs a token for Ines, and then somebody tries to change the role in it:

```ts
// base64url is base64 with three characters changed, so that it fits into a URL.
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
console.log('anyone can read:', JSON.parse(decode(claims)));
console.log('genuine:', await isGenuine(token));

const admin = encode(JSON.stringify({ sub: 'ines', role: 'admin' }));
const forged = `${header}.${admin}.${signature}`;
console.log('with another role:', await isGenuine(forged));
```

```output
anyone can read: { sub: 'ines', role: 'reader' }
genuine: true
with another role: false
```

The first line of the output didn't need the key. A JWT like this is **signed, not encrypted**. Nobody can change it unnoticed, and everybody who has it can read it, so never put anything secret into one.

A genuine signature isn't the end of the check. The server also has to look at the claims: whether the token has expired (`exp`), who issued it (`iss`), and whether it was meant for this API (`aud`). It also has to decide by itself which algorithm it accepts. The header names one, but the header comes from whoever sent the token, so it can't be trusted. Use a library for this too.

## Taking it back

The real difference between the two shows when an account is stolen, or somebody is fired. How fast can you lock them out?

- **With a session, immediately.** You delete it, and the next request is refused. In return, every request needs a lookup, in a store that all your servers can reach.
- **With a token, not before it expires.** Any server can check it without asking anyone, and for the same reason, no server hears that it was withdrawn. You could keep a list of withdrawn tokens, but then you need a lookup again.

The usual compromise is to use two tokens. The **access token** goes with each request and lasts for minutes. The **refresh token** lasts longer and is only used to get a new access token. It's looked up each time, so it can be withdrawn. Many services also replace it whenever it's used, so that a stolen copy is noticed when it's used a second time. A stolen access token is then a problem for minutes instead of weeks.

For a website with its own server, a session is the simpler choice. Tokens are worth it when several services have to check who's asking.

In that case, don't share one secret as the example does. Every service that can check such a token could also create one. Sign with a **private key** that only the sign-in service has, and let the others check with the **public key**. The algorithms for that have names such as `RS256` and `ES256`.

## Where the browser keeps it

In a browser, keep either one in a cookie with `HttpOnly`, `Secure` and `SameSite`, where JavaScript can't read it. Any script on the page can read `localStorage`, so a single [cross-site scripting](/lessons/browser-xss) hole is enough to copy a token from there and use it somewhere else.

The browser adds a cookie to requests by itself, so you also have to protect the site against [cross-site request forgery](/lessons/cookies). And neither place stops an injected script from sending requests while the page is open.

A phone app or another server isn't a browser, so none of this applies to them. They send the token themselves, in the `Authorization` header.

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
