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
    if (cached) return cached;

    const profile = await this.fetchProfile(id);
    const storedMeanwhile = this.profiles.get(id);
    if (storedMeanwhile) return storedMeanwhile;
    this.profiles.set(id, profile);
    return profile;
  }
}
