import type { Link, Look, Scene, Walkthrough } from '../../steps/scene.ts';

const places = {
  You: { text: 'You', column: 2.4, row: 0 },
  App: { text: 'Print app', column: 0, row: 1.5 },
  'Sign-in': { text: 'Sign-in', column: 4.8, row: 1.5 },
  Photos: { text: 'Photos', column: 2.4, row: 3 },
};
type Name = keyof typeof places;

function sceneOf(link: Pick<Link, 'from' | 'to' | 'text'> & { from: Name; to: Name }): Scene {
  const lookOf = (name: Name): Look => (name === link.to ? 'current' : 'plain');
  return {
    boxes: (Object.keys(places) as Name[]).map((id) => ({
      id,
      ...places[id],
      span: 1.8,
      look: lookOf(id),
    })),
    links: [{ ...link, look: 'current', arrow: true }],
  };
}

export const authorizationCode: Walkthrough = {
  title: 'A print app gets to read your photos',
  steps: [
    {
      says: 'You click “Print my photos”. The app makes up a secret, the verifier, and keeps it.',
      scene: sceneOf({ from: 'You', to: 'App', text: 'click' }),
    },
    {
      says: 'The app sends your browser to the photo service’s sign-in page. The URL says which app it is, what it wants to do and where to return to. It also has the challenge, a hash of the secret.',
      scene: sceneOf({ from: 'App', to: 'Sign-in', text: 'challenge' }),
    },
    {
      says: 'You sign in there and agree that the app may read your photos. The app never sees your password.',
      scene: sceneOf({ from: 'You', to: 'Sign-in', text: 'agree' }),
    },
    {
      says: 'The photo service sends your browser back to the app, with a code in the URL. The code works once, and only for a short time.',
      scene: sceneOf({ from: 'Sign-in', to: 'App', text: 'code' }),
    },
    {
      says: 'The app sends the code and the secret straight to the photo service, not through the address bar. The service hashes the secret and compares it with the challenge from step 2.',
      scene: sceneOf({ from: 'App', to: 'Sign-in', text: 'code + secret' }),
    },
    {
      says: 'They match, so the app gets an access token. It’s only good for reading photos.',
      scene: sceneOf({ from: 'Sign-in', to: 'App', text: 'token' }),
    },
    {
      says: 'The app sends the token with each request for a photo. The service checks it, and sends the photo.',
      scene: sceneOf({ from: 'App', to: 'Photos', text: 'token' }),
    },
  ],
};
