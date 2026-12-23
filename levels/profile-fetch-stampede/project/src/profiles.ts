export type Profile = { id: string; displayName: string; avatarUrl: string };

export type FetchProfile = (id: string) => Promise<Profile>;

/**
 * Keeps profiles for the length of a page view, so the header, the comment list
 * and the mentions popover share one request per person.
 */
export class ProfileCache {
  private readonly profiles = new Map<string, Profile>();
  private readonly fetchProfile: FetchProfile;

  constructor(fetchProfile: FetchProfile) {
    this.fetchProfile = fetchProfile;
  }

  async get(id: string): Promise<Profile> {
    const cached = this.profiles.get(id);
    // @probe cached "already cached when asked": cached !== undefined
    if (cached) return cached;

    const profile = await this.fetchProfile(id);
    this.profiles.set(id, profile); // @fault
    // @probe stored "profiles stored so far": this.profiles.size
    return profile;
  }
}
