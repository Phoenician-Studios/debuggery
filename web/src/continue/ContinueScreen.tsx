import { use, useEffect, useState } from 'react';
import { saveStatusText } from '../account/saveStatusText.ts';
import { SignInButton } from '../account/SignInButton.tsx';
import { SignInContext } from '../account/signInContext.ts';
import type { Account } from '../account/useAccount.ts';
import { progressHref } from '../addresses/hrefs.ts';
import { loadBestScores } from '../best-scores/bestScores.ts';
import { levels } from '../catalog/levels.ts';
import { HeroPage } from '../hero-page/HeroPage.tsx';
import { Loading } from '../Loading.tsx';
import { usePageTitle } from '../pageTitle.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import type { ClearableStore } from '../storage/store.ts';
import { ContinueCard } from './ContinueCard.tsx';
import { greetingFor, pageName } from './greeting.ts';
import { hasPlayed } from './hasPlayed.ts';
import { pickUpsFor, type PickUp } from './pickUp.ts';
import './continue.css';

/** How long the API has to say who is here. The page works without it. */
const patienceMs = 5_000;

interface ContinueScreenProps {
  store: ClearableStore;
  account: Pick<Account, 'session' | 'isLookingUp' | 'saveStatus'>;
}

/** Leads back to what the player was doing, or to what comes next. */
export default function ContinueScreen({ store, account }: ContinueScreenProps) {
  const { session, isLookingUp, saveStatus } = account;
  const pickUps = pickUpsFor(store);
  const isNew = !hasPlayed(store) && pickUps[0]?.reason !== 'left off';

  // A browser with nothing in it can't tell a new player from one who has played on another device.
  const isCatchingUp = Boolean(session?.player) && isNew && saveStatus === 'saving';
  const isLate = useIsLate(patienceMs);
  const isKnown = isLate || (!isLookingUp && !isCatchingUp);
  const [isReady, setIsReady] = useState(isKnown);
  if (isKnown && !isReady) setIsReady(true);

  // The greeting has the focus, so it only comes once it's certain.
  if (!isReady) return <Loading shape="article" />;
  return <Arrival store={store} account={account} pickUps={pickUps} isNew={isNew} />;
}

/** Whether the page has been open for that long. */
function useIsLate(milliseconds: number): boolean {
  const [isLate, setIsLate] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setIsLate(true), milliseconds);
    return () => clearTimeout(timer);
  }, [milliseconds]);
  return isLate;
}

interface ArrivalProps extends ContinueScreenProps {
  pickUps: readonly PickUp[];
  isNew: boolean;
}

function Arrival({ store, account: { session, saveStatus }, pickUps, isNew }: ArrivalProps) {
  const headingRef = usePageHeading();
  // The greeting has the player's name in it, which isn't for the tab or the browser's history.
  usePageTitle(pageName);
  const player = session?.player;
  // The heading has the focus, so news that comes late doesn't change it. Signing out does.
  const [greeting] = useState(() => greetingFor(player, isNew));
  const isBlocked = player?.standing === 'blocked';
  const isUnsaved = player && saveStatus !== 'saved' && saveStatus !== 'saving';
  return (
    <HeroPage
      words={
        <>
          <h1 ref={headingRef} tabIndex={-1}>
            {player ? greeting : pageName}
          </h1>
          {isNew && !isBlocked ? <FirstTime /> : <SoFar store={store} />}
          {isNew && isUnsaved && <p>{saveStatusText[saveStatus]}</p>}
        </>
      }
      beside={!isBlocked && <ContinueCard pickUps={pickUps} isNew={isNew} />}
    />
  );
}

function SoFar({ store }: { store: ClearableStore }) {
  const scores = loadBestScores(store);
  const solved = levels.filter(({ id }) => scores[id] !== undefined).length;
  return (
    <p className="continue__so-far">
      {solved > 0 && `You’ve solved ${solved} of ${levels.length} bugs. `}
      <a href={progressHref}>See your progress</a>
    </p>
  );
}

function FirstTime() {
  const canSignIn = use(SignInContext) !== null;
  return (
    <>
      <p>Once you’ve started something, this page leads you back to it.</p>
      {canSignIn && (
        <p>
          Have you played in another browser?{' '}
          <SignInButton className="text-button">Sign in</SignInButton> to bring back what you solved
          there.
        </p>
      )}
    </>
  );
}
