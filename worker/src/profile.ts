import { profileSchema } from '../../shared/profile.ts';
import { playerRoute } from './playerRoute.ts';
import { readBody } from './readBody.ts';
import { saveProfile } from './sessions.ts';

/** Saves the name and avatar a player has chosen, both at once. */
export const changeProfile = playerRoute(['active'], async (request, env, { player }) => {
  await saveProfile(env.DB, player.id, await readBody(request, profileSchema));
  return new Response(null, { status: 204 });
});
