/** What our sign-in service says about an access token that's valid right now. */
export interface AccessToken {
  token: string;
  /** The website or application that asked for it. */
  clientId: string;
  volunteerId: string;
  /** The service that the token was issued for. */
  audience: string;
}

/** Asks the sign-in service. Null means that it didn't issue the token, or that it has expired. */
export type LookUpToken = (token: string) => Promise<AccessToken | null>;

export const website = 'https://harbor-theater.example';

/** Who is signed in on the website, or null for a visitor. */
export async function signedInVolunteer(
  request: Request,
  lookUpToken: LookUpToken,
): Promise<string | null> {
  const [scheme, token] = (request.headers.get('Authorization') ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) return null;
  const accessToken = await lookUpToken(token);
  if (accessToken?.audience !== website) return null;
  return accessToken.volunteerId;
}
