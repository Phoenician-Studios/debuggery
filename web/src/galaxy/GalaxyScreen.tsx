import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { BestScores } from '../bug-hunt/progress.ts';
import { levelHref, universeHref } from '../bug-hunt/useHashRoute.ts';
import { difficultyColors } from '../difficulty/difficulty.ts';
import type { LevelSummary } from '../levels/recording.ts';
import { usePageTitle } from '../pageTitle.ts';
import { useReducedMotion } from '../useMediaQuery.ts';
import { progressIn } from './access.ts';
import type { ChartedConstellation } from './chart.ts';
import { findGalaxy, type ChartedGalaxy } from './galaxies.ts';
import { GalaxyMap } from './GalaxyMap.tsx';
import { LockedGalaxyDialog } from './LockedGalaxyDialog.tsx';
import { loadRecording } from '../levels/loadRecording.ts';
import { nextStop } from './nextStop.ts';
import { GalaxyIndex, UniverseIndex } from './StarIndex.tsx';
import type { MapView } from './views.ts';
import { HowItWorks } from '../welcome/HowItWorks.tsx';

/** Long enough to fly in, watch the star go off and take it in. */
const showcaseMilliseconds = 3800;

interface GalaxyScreenProps {
  chart: readonly ChartedConstellation<LevelSummary>[];
  openGalaxies: readonly ChartedGalaxy[];
  bestScores: BestScores;
  /** The galaxy in the URL, if any. A locked one shows its paywall instead. */
  galaxyId: string | undefined;
  /** The Level the player just left, so the camera can pull back from its star. */
  cameFromLevelId: string | undefined;
  /** The star that visit lit for the first time, if it did. */
  newlyLitLevelId: string | undefined;
  /** Called once that star has been set off, so it only happens once. */
  onIgnite: () => void;
  isAdmin: boolean;
  hasProgress: boolean;
  onReset: () => void;
  /** Signing in and out, if the page offers it. */
  account?: ReactNode;
}

export function GalaxyScreen({
  chart,
  openGalaxies,
  bestScores,
  galaxyId,
  cameFromLevelId,
  newlyLitLevelId,
  onIgnite,
  isAdmin,
  hasProgress,
  onReset,
  account,
}: GalaxyScreenProps) {
  const hasMotion = !useReducedMotion();
  const indexRef = useRef<HTMLDivElement>(null);
  const explanationRef = useRef<HTMLHeadingElement>(null);
  const [highlightedLevelId, setHighlightedLevelId] = useState<string | null>(null);
  const [flight, setFlight] = useState<{ levelId: string; from: string | undefined } | null>(null);
  const [zoomedTo, setZoomedTo] = useState<{ galaxyId: string; constellationId: string } | null>(
    null,
  );

  // Going anywhere else on the map calls off a flight that hasn't landed yet.
  if (flight && flight.from !== galaxyId) setFlight(null);
  const destinationId = flight?.from === galaxyId ? flight?.levelId : undefined;
  const travelTo = (levelId: string) => setFlight({ levelId, from: galaxyId });

  // Fetching the Level early means there's nothing to wait for on arrival.
  const upcomingLevelId = destinationId ?? highlightedLevelId;
  useEffect(() => {
    // The Level's own page says so if it can't be downloaded.
    if (upcomingLevelId) loadRecording(upcomingLevelId).catch(() => undefined);
  }, [upcomingLevelId]);

  const requested = findGalaxy(galaxyId);
  usePageTitle(requested && `${requested.name} · Bug Hunt`);
  const galaxy = openGalaxies.find(({ id }) => id === galaxyId);
  const openConstellationId =
    galaxy && zoomedTo?.galaxyId === galaxy.id ? zoomedTo.constellationId : null;
  const openGalaxyIds = useMemo(() => openGalaxies.map(({ id }) => id), [openGalaxies]);

  // A newly lit star goes off up close, and then the camera pulls back to the whole galaxy.
  const [showcaseLevelId, setShowcaseLevelId] = useState(hasMotion ? newlyLitLevelId : undefined);
  useEffect(() => {
    if (!showcaseLevelId) return;
    const timer = setTimeout(() => setShowcaseLevelId(undefined), showcaseMilliseconds);
    return () => clearTimeout(timer);
  }, [showcaseLevelId]);
  const showcase = chart.find(
    (each) =>
      each.galaxy.id === galaxy?.id && each.stars.some(({ level }) => level.id === showcaseLevelId),
  );
  const closeUpId = openConstellationId ?? showcase?.constellation.id;

  const view = useMemo<MapView>(() => {
    if (destinationId) return { kind: 'star', levelId: destinationId };
    if (!galaxy) return { kind: 'universe' };
    return closeUpId
      ? { kind: 'constellation', galaxyId: galaxy.id, constellationId: closeUpId }
      : { kind: 'galaxy', galaxyId: galaxy.id };
  }, [destinationId, galaxy, closeUpId]);

  const latest = useRef({ cameFromLevelId, newlyLitLevelId });
  useEffect(() => {
    latest.current = { cameFromLevelId, newlyLitLevelId };
  });
  // A locked galaxy only opens a dialog, so the list behind it stays where it is.
  const openGalaxyId = galaxy?.id;
  const hasMovedOn = useRef(false);
  const firstGalaxyId = useRef(openGalaxyId);
  useEffect(() => {
    if (openGalaxyId !== firstGalaxyId.current) hasMovedOn.current = true;
    const { cameFromLevelId: lastLevelId, newlyLitLevelId: newlyLit } = latest.current;
    const star =
      lastLevelId && !hasMovedOn.current ? document.getElementById(`star-${lastLevelId}`) : null;
    // Coming straight back from a Level puts the player where they left the list. If they just solved it,
    // they start at the top, or on a phone they'd miss the star lighting up on the map.
    if (star && !newlyLit) {
      star.focus();
      return;
    }
    window.scrollTo(0, 0);
    indexRef.current?.querySelector('h1')?.focus({ preventScroll: true });
  }, [openGalaxyId]);

  const nextHere =
    galaxy &&
    nextStop(
      chart.filter((each) => each.galaxy.id === galaxy.id),
      openGalaxies,
      bestScores,
    );
  const next = nextHere ?? nextStop(chart, openGalaxies, bestScores);
  const links = {
    onHighlight: setHighlightedLevelId,
    onTravel: hasMotion ? travelTo : null,
  };
  const zoomTo = (constellationId: string | null) =>
    setZoomedTo(galaxy && constellationId ? { galaxyId: galaxy.id, constellationId } : null);
  const destination = chart
    .flatMap(({ stars }) => stars)
    .find(({ level }) => level.id === destinationId)?.level;

  const newcomersLevel = !galaxy && Object.keys(bestScores).length === 0 ? next?.level : undefined;
  const explain = () => {
    const heading = explanationRef.current;
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ behavior: hasMotion ? 'smooth' : 'auto' });
  };

  return (
    <>
      <div className="galaxy-screen">
        <GalaxyMap
          chart={chart}
          openGalaxyIds={openGalaxyIds}
          bestScores={bestScores}
          view={view}
          startView={cameFromLevelId ? { kind: 'star', levelId: cameFromLevelId } : undefined}
          newlyLitLevelId={newlyLitLevelId}
          onIgnite={onIgnite}
          hasMotion={hasMotion}
          highlightedLevelId={highlightedLevelId}
          onHighlight={setHighlightedLevelId}
          onTravel={travelTo}
          onOpenConstellation={zoomTo}
          letsPageScroll={newcomersLevel !== undefined}
          onArrive={(reached) => {
            if (reached.kind === 'star') window.location.hash = levelHref(reached.levelId);
          }}
        />
        <div ref={indexRef} className="star-index">
          {galaxy ? (
            <GalaxyIndex
              galaxy={galaxy}
              chart={chart}
              bestScores={bestScores}
              next={next}
              links={links}
              openConstellationId={openConstellationId}
              onOpenConstellation={zoomTo}
            />
          ) : (
            <UniverseIndex
              chart={chart}
              openGalaxyIds={openGalaxyIds}
              bestScores={bestScores}
              next={next}
              links={links}
              isAdmin={isAdmin}
              hasProgress={hasProgress}
              onReset={onReset}
              account={account}
              onExplain={explain}
            />
          )}
        </div>
        {destination && (
          <div
            className="arrival-flash"
            style={{ background: difficultyColors[destination.difficulty] }}
          />
        )}
        {requested && !galaxy && (
          <LockedGalaxyDialog
            key={requested.id}
            galaxy={requested}
            unlockProgress={
              requested.kind === 'charted' && requested.unlock
                ? progressIn(requested.unlock.byFinishing, chart, bestScores)
                : null
            }
            onClose={() => {
              window.location.hash = universeHref;
            }}
          />
        )}
      </div>
      {newcomersLevel && <HowItWorks firstLevel={newcomersLevel} headingRef={explanationRef} />}
    </>
  );
}
