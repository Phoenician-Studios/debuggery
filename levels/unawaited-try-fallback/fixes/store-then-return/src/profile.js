export const GUEST_PROFILE = { name: 'Guest', recommendations: [] };

/**
 * Loads the profile for the account page. If the profile service is down,
 * the page should still render, with the guest profile.
 */
export async function loadProfile(userId, fetchProfile) {
  try {
    const profile = fetchProfile(userId);
    return profile;
  } catch (error) {
    return GUEST_PROFILE;
  }
}
