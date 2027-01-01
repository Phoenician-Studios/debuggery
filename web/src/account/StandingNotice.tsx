import type { Standing } from '../../../shared/standing.ts';
import { providerNames } from '../../../shared/signIn.ts';
import { feedbackHref } from '../addresses/hrefs.ts';
import type { Player } from './session.ts';
import './standing-notice.css';

const texts: Record<Exclude<Standing, 'active'>, { title: string; meaning: string }> = {
  'read-only': {
    title: 'Your account is read-only',
    meaning:
      'We limited it because of how it was used. You can play, but nothing new is saved to it.',
  },
  blocked: {
    title: 'Your account is blocked',
    meaning:
      'We blocked it because of how it was used. You can read the lessons, but you can’t play, and nothing new is saved to it.',
  },
};

/** Tells the player that an admin has limited or blocked their account, and how to object. */
export function StandingNotice({ player }: { player: Player }) {
  if (player.standing === 'active') return null;
  const { title, meaning } = texts[player.standing];
  return (
    <section className="standing-notice" aria-labelledby="standing-title">
      <p id="standing-title" className="standing-notice__title">
        {title}
      </p>
      <p>
        {meaning} If you think that’s a mistake, <a href={feedbackHref()}>write to us</a>. The form
        doesn’t say who you are, so name the account: {player.username}, with{' '}
        {providerNames[player.provider]}.
      </p>
    </section>
  );
}

/** Takes the place of the work on a page with something to solve. */
export const BlockedSign = () => (
  <p className="blocked-sign">You can’t play while your account is blocked.</p>
);
