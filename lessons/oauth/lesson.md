> **OAuth 2.0** is a standard that lets an app use somebody's data at another service, without ever getting their password. **OpenID Connect** is a layer on top of it that tells the app, in a standard way, who that person is.

Every "Sign in with" button uses these two. The libraries do most of the work, and the mistakes happen around them: an app accepts the wrong token, or a secret ends up in a web page where anybody can read it. To avoid that, you need to know which part each token plays.

The example in this lesson is a print shop, whose app prints the photos that you keep at a photo service. Without OAuth, you'd have to give the app your password. It could then read everything, change everything, and keep doing it until you changed the password.

With OAuth, the photo service asks you, and then gives the app an **access token**. The token is only good for what you agreed to, such as reading photos, and that limit is called a **scope**. It expires soon. You can also withdraw your permission at the photo service, and the app gets no new token.

## Who does what

| Name in the standard     | In the example                                                         |
| ------------------------ | ---------------------------------------------------------------------- |
| **Resource owner**       | You                                                                    |
| **Client**               | The print shop's app                                                   |
| **Authorization server** | The part of the photo service where you sign in, and that gives tokens |
| **Resource server**      | The part that has the photos, usually an API                           |

## The authorization code flow

When a person is involved, this is the way to get a token:

```walkthrough
authorization-code
```

The app first gets a code, and then exchanges it for the token. That looks like a detour, and there's a good reason for it. The response in step 4 is part of a URL, and URLs end up in the browser's history and in logs. A code that's stolen there is worth little. It lasts for a short time, it works once, and nobody can exchange it without the secret from step 1.

## What PKCE adds

That secret is **PKCE** (Proof Key for Code Exchange, pronounced "pixy"). The app makes up a random value, the **verifier**, and first sends only its hash, the **challenge**. When it exchanges the code, it sends the verifier itself. The server hashes that and compares the two. In this example, a thief gets hold of a code and tries the same:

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

PKCE also ties the response to the sign-in that this browser started. Without it, somebody could slip you a code of their own, and you'd be signed in to their account without noticing. Before PKCE, apps prevented that with a random value called `state`, which they sent along and compared at the end, and many still do.

An app with a server of its own also has a **client secret**, which it sends along in step 5. An app that runs only in a browser or on a phone can't have one, because anybody can take the app apart and read it. For those apps, PKCE is required, and it's recommended for all the others.

## When there's no person

Sometimes one server calls another, such as a job that fetches prices every night. Nobody is there to click or agree. The server then sends its own id and secret to the authorization server, and gets an access token for itself. That's the **client credentials flow**.

## Signing in with another service

An access token says what the app may do. It isn't made to tell the app who you are, or even that it was you who signed in. OpenID Connect is made for that. The app asks for the scope `openid`, and gets an **ID token** together with the access token.

The ID token is a [signed JWT](/lessons/authentication) with facts about the sign-in: who issued it (`iss`), which app it's for (`aud`), a fixed id for the person (`sub`), and when it expires (`exp`). The app checks the signature and all of these, and then starts a session of its own.

- **The ID token** is for the app, which uses it to find out who signed in. Don't send it to an API.
- **The access token** is for the API. The app only passes it on, and shouldn't read it.

Recognize the person by `iss` and `sub` together. Their email address isn't reliable, because people change addresses, and an old one can be given to somebody else.

## Common mistakes

- **Accepting any URL to return to.** The authorization server has to compare the redirect URL with the registered ones exactly. Otherwise, somebody can have your code sent to their own site.
- **Keeping tokens in the page.** Any script that gets into the page can use them. In the safer design, a small server exchanges the code, keeps the tokens, and gives the browser only a session cookie. It's called a **backend for frontend**.
- **Using an old flow.** The **implicit flow** put the token into the URL, and the **password grant** gave the app your password after all. The current security recommendations advise against the first and forbid the second.

## Explain it

Answer out loud before you open the points: **what happens when you click “Sign in with” another service?**

<details>
<summary>What a good answer covers</summary>

- The app sends the browser to the other service, with its id, the scopes it wants, where to return to, and a PKCE challenge.
- You sign in there and agree. The app never sees your password.
- The browser comes back to the app with a short-lived code that works once.
- The app exchanges the code and its PKCE verifier for tokens, directly with the service. A stolen code is useless without the verifier.
- OAuth 2.0 is about access: the access token is for the API. OpenID Connect is about identity: the ID token tells the app who signed in.
- The app checks the ID token's signature, issuer, audience and expiry, and then starts a session of its own.

</details>
