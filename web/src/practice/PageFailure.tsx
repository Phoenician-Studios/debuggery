import { currentAddress } from '../addresses/currentAddress.ts';
import { feedbackHref, homeHref, universeHref } from '../addresses/hrefs.ts';
import { routeAt } from '../addresses/route.ts';
import { NotLoaded } from '../notLoaded.ts';
import { useIsOnline } from '../useIsOnline.ts';
import { usePageHeading } from './usePageHeading.ts';

const wording = {
  broken: { heading: 'Something broke', reason: 'This page hit a bug of ours.' },
  missing: {
    heading: 'This page didn’t load',
    reason: 'Reload to try again, and tell us if that doesn’t help.',
  },
  offline: { heading: 'You’re offline', reason: 'This page isn’t downloaded yet.' },
};

/** What takes the place of a page that broke or never arrived, with the ways on from there. */
export function PageFailure({ error }: { error: unknown }) {
  const isOnline = useIsOnline();
  const kind = !(error instanceof NotLoaded) ? 'broken' : isOnline ? 'missing' : 'offline';
  // The heading takes the focus when it's drawn, so a new kind needs a new screen.
  return <Failure key={kind} {...wording[kind]} isOnline={isOnline} />;
}

interface FailureProps {
  heading: string;
  reason: string;
  isOnline: boolean;
}

function Failure({ heading, reason, isOnline }: FailureProps) {
  const headingRef = usePageHeading();
  const address = currentAddress();
  const { screen } = routeAt(address);
  return (
    <section className="lost" aria-labelledby="failure-heading">
      <span className="lost__star" aria-hidden="true" />
      <h1 id="failure-heading" ref={headingRef} tabIndex={-1}>
        {heading}
      </h1>
      <p>{reason} Your progress is still saved.</p>
      <p className="notice__actions">
        {/* Offline, a reload would swap the whole site for the browser's error page. */}
        {isOnline && (
          <button type="button" className="button" onClick={() => window.location.reload()}>
            Reload
          </button>
        )}
        {isOnline && screen !== 'feedback' && (
          <a href={feedbackHref(address)}>Tell us what happened</a>
        )}
        {screen === 'home' ? (
          <a href={universeHref}>Go to the map</a>
        ) : (
          <a href={homeHref}>Go to the home page</a>
        )}
      </p>
    </section>
  );
}
