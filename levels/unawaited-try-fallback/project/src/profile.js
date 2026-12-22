export const GUEST_PROFILE = { name: 'Guest', recommendations: [] };

/**
 * Loads the profile for the account page. If the profile service is down,
 * the page should still render, with the guest profile.
 */
export async function loadProfile(userId, fetchProfile) {
  try {
    // @probe calling "user id requested": userId
    return fetchProfile(userId); // @fault
  } catch (error) {
    // @probe caught "error caught": error.message
    return GUEST_PROFILE;
  }
}
