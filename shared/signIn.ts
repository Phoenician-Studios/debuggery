/** The accounts a player can sign in with, in the order the site offers them. */
export const providers = ['github', 'google'] as const;

export type Provider = (typeof providers)[number];

export const providerNames: Record<Provider, string> = { github: 'GitHub', google: 'Google' };

/** Where the site posts to start signing in. */
export const signInPaths: Record<Provider, string> = {
  github: '/api/sign-in',
  google: '/api/sign-in/google',
};
