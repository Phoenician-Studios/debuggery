export type Profile = { id: string; displayName: string; avatarUrl: string };

export type FetchProfile = (id: string) => Promise<Profile>;

/**
 * Keeps profiles for the length of a page view, so the header, the comment list
 * and the mentions popover share one request per person.
 */
export class ProfileCache {
  private readonly profiles = new Map<string, Promise<Profile>>();
  private readonly fetchProfile: FetchProfile;

  constructor(fetchProfile: FetchProfile) {
    this.fetchProfile = fetchProfile;
  }

  get(id: string): Promise<Profile> {
    const cached = this.profiles.get(id);
    if (cached) return cached;

    const request = this.fetchProfile(id);
    this.profiles.set(id, request);
    request.catch(() => this.profiles.delete(id));
    return request;
  }
}
