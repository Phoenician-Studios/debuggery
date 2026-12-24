> **OAuth 2.0** is a standard that lets an app use somebody's data at another service, without ever getting their password. **OpenID Connect** adds a standard way to tell the app who that person is.

A print shop's app wants to print the photos you keep at a photo service. Without OAuth, you'd have to give the app your password. It could then read everything, change everything, and keep doing it until you change the password.

With OAuth, the photo service asks you, and gives the app an **access token**. The token is only good for what you agreed to, such as reading photos. That limit is called a **scope**. The token expires soon. You can also withdraw your permission without changing your password. The app then gets no new tokens, and the one it has runs out.

## Who does what

| Name in the standard     | In the example                                                         |
| ------------------------ | ---------------------------------------------------------------------- |
| **Resource owner**       | You                                                                    |
| **Client**               | The print shop's app                                                   |
| **Authorization server** | The part of the photo service where you sign in, and that gives tokens |
| **Resource server**      | The part that has the photos, usually an API                           |

## The authorization code flow

This is the way to get a token when a person is involved.

```walkthrough
authorization-code
```

Why the detour with a code, and not the token right away? The answer in step 4 travels through the address bar. Addresses end up in the browser's history and in logs. A code that's stolen there is worth little: it lasts for a short time, works once, and nobody can trade it in without the secret from step 1.

## What PKCE adds

That secret is **PKCE** (Proof Key for Code Exchange, say "pixy"). The app makes up a random value, the **verifier**, and first sends only its hash, the **challenge**. When it trades in the code, it sends the verifier itself. The server hashes it and compares.

```ts
async function hash(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  const base64 = btoa(String.fromCharCode(...new Uint8Array(digest)));
  return base64.replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}
// Long and random. The standard asks for 43 to 128 characters.
const newVerifier = () => crypto.randomUUID() + crypto.randomUUID();

// The authorization server remembers which challenge belongs to which code.
const challenges = new Map<string, string>();

async function tradeIn(code: string, verifier: string): Promise<string> {
  const challenge = challenges.get(code);
  if (challenge === undefined) return 'refused: unknown or used code';
  challenges.delete(code);
  return (await hash(verifier)) === challenge ? 'access token' : 'refused: wrong verifier';
}

const verifier = newVerifier();
challenges.set('code-1', await hash(verifier));
console.log('the app:', await tradeIn('code-1', verifier));
console.log('the same code again:', await tradeIn('code-1', verifier));

challenges.set('code-2', await hash(newVerifier()));
console.log('a thief with a stolen code:', await tradeIn('code-2', newVerifier()));
```

```output
the app: access token
the same code again: refused: unknown or used code
a thief with a stolen code: refused: wrong verifier
```

PKCE also ties the answer to the sign-in that this browser started. Nobody can slip you a code of their own and get you signed in as them. Before PKCE, apps sent a random `state` along and compared it at the end, and many still do.

An app with a server of its own also has a **client secret**, which it sends along in step 5. An app that runs only in a browser or on a phone can't have one, because anybody can take the app apart and read it. For those, PKCE is required. Today's advice is to use it for the others as well.

## When there's no person

Sometimes one server calls another, such as a job that fetches prices every night. Nobody is there to click or agree. The server then sends its own id and secret to the authorization server, and gets an access token for itself. That's the **client credentials flow**.

## Signing in with another service

An access token says what the app may do. It isn't made to tell the app who you are, or even that it was you who signed in. That's what OpenID Connect is for. The app asks for the scope `openid`, and gets an **ID token** together with the access token.

The ID token is a [signed JWT](/#/lessons/authentication) with facts about the sign-in: who issued it (`iss`), which app it's for (`aud`), a fixed id for the person (`sub`), and when it expires (`exp`). The app checks all of them.

- **ID token**: for the app, to know who signed in. Don't send it to an API.
- **Access token**: for the API. The app only passes it on, and shouldn't read it.

Recognize the person by `iss` and `sub` together, and not by their email address. People change addresses, and an old one can be given to somebody else.

## Common mistakes

- **Accepting any address to return to.** The authorization server has to compare the redirect address with the registered ones exactly. Otherwise somebody has your code sent to their own site.
- **Keeping tokens in the page.** Any script that gets into the page can use them. The safer design has a small server that does the trade in step 5, keeps the tokens, and gives the browser only a session cookie. It's called a **backend for frontend**.
- **Using an old flow.** The **implicit flow** put the token into the address, and the **password grant** gave the app your password after all. The current advice is against the first, and forbids the second.

## Explain it

Answer out loud before you open the points: **what happens when you click “Sign in with” another service?**

<details>
<summary>What a good answer covers</summary>

- The app sends the browser to the other service, with its id, the scopes it wants, where to return to, and a PKCE challenge.
- You sign in there and agree. The app never sees your password.
- The browser comes back to the app with a short-lived code that works once.
- The app trades the code and its PKCE verifier for tokens, directly with the service. A stolen code is useless without the verifier.
- OAuth 2.0 is about access: the access token is for the API. OpenID Connect is about identity: the ID token tells the app who signed in.
- The app checks the ID token's signature, issuer, audience and expiry, and then starts a session of its own.

</details>
