import { useEffect, useMemo, useRef, type MouseEvent, type PointerEvent } from 'react';
import type { BestScores } from '../best-scores/bestScores.ts';
import { galaxyHref, incidentHref, levelHref } from '../addresses/hrefs.ts';
import { difficultyColors } from '../difficulty/difficulty.ts';
import { incidents } from '../catalog/incidents.ts';
import { SignalGlyph } from './SignalGlyph.tsx';
import type { LevelSummary } from '../levels/recording.ts';
import { project, type Lens, type ScreenPoint } from './camera.ts';
import type { ChartedConstellation } from './chart.ts';
import { galaxies } from './galaxies.ts';
import { lightsFor } from './lights.ts';
import { MapControls } from './MapControls.tsx';
import { nameOffset, nudgeOffButtons, placeNames, type Box, type NameSlot } from './placeNames.ts';
import { RestPacer } from './restPacer.ts';
import { buildSky } from './sky/particles.ts';
import { GalaxyScene } from './scene.ts';
import {
  layoutOf,
  nameNudge,
  signaledOnMap,
  signalPosition,
  signalRoom,
  type MapLayout,
} from './signals.ts';
import { StarGlyph } from './StarGlyph.tsx';
import { isPlainClick } from './isPlainClick.ts';
import { poseFor, poseFromAfar, type MapView } from './views.ts';

interface GalaxyMapProps {
  chart: readonly ChartedConstellation<LevelSummary>[];
  bestScores: BestScores;
  view: MapView;
  /** Where the camera begins. Left out, it flies in from far away. */
  startView?: MapView | undefined;
  /** A star that was just lit for the first time, to set off as the camera pulls back. */
  newlyLitLevelId?: string | undefined;
  onIgnite: () => void;
  hasMotion: boolean;
  highlightedLevelId: string | null;
  onHighlight: (levelId: string | null) => void;
  onTravel: (levelId: string) => void;
  onOpenConstellation: (constellationId: string) => void;
  onArrive: (view: MapView) => void;
}

const flightTimes: Record<MapView['kind'], number> = {
  universe: 2200,
  galaxy: 2000,
  constellation: 1300,
  star: 1300,
};
/** Pixels between a constellation's name and its nearest star. */
const labelGap = 34;
/** Seconds the camera gets to pull back before a newly lit star goes off. */
const ignitionDelay = 1.2;
/** How long the camera takes to find its way back after the player moved it. */
const resetTime = 700;
const dragThreshold = 5;
const radiansPerPixel = 0.005;

/** Outlives the map, so a slow device doesn't have to show again that it's slow on each visit. */
const restPacer = new RestPacer();

const wideLayout = '(min-width: 60rem)';

/**
 * The sky, with links laid over the stars. It's hidden from assistive technology and the
 * tab order because the star index beside it offers the same links as an ordinary list.
 */
export function GalaxyMap({
  chart,
  bestScores,
  view,
  startView,
  newlyLitLevelId,
  onIgnite,
  hasMotion,
  highlightedLevelId,
  onHighlight,
  onTravel,
  onOpenConstellation,
  onArrive,
}: GalaxyMapProps) {
  // The star index lists every Incident. The map shows as many as it has room for.
  const isResolved = ({ id }: { id: string }) => bestScores[id] !== undefined;
  const signaled = signaledOnMap(incidents, isResolved);
  const nextIncident = incidents.find((incident) => !isResolved(incident));
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const clearingRef = useRef<HTMLDivElement>(null);
  const buttonsRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<GalaxyScene | null>(null);
  const lights = useMemo(() => lightsFor(chart, bestScores), [chart, bestScores]);
  const latest = useRef({ view, startView, newlyLitLevelId, onIgnite, onArrive });
  const drag = useRef({ isDown: false, hasMoved: false, x: 0, y: 0 });

  useEffect(() => {
    latest.current = { view, startView, newlyLitLevelId, onIgnite, onArrive };
  });

  useEffect(() => {
    const [stage, canvas, overlay, clearing] = [
      stageRef.current,
      canvasRef.current,
      overlayRef.current,
      clearingRef.current,
    ];
    if (!stage || !canvas || !overlay || !clearing) return;

    const map: MapShape = { width: 0, layout: 'wide', buttons: null };
    const isWide = window.matchMedia(wideLayout).matches;
    const scene = new GalaxyScene({
      canvas,
      sky: buildSky(galaxies, isWide ? 1 : 0.5),
      hasMotion,
      restPacer,
      onFrame: overlayPlacer(overlay, chart, () => latest.current.view, map),
    });
    const measure = () => {
      const { left, top, width, height } = stage.getBoundingClientRect();
      const free = clearing.getBoundingClientRect();
      map.width = width;
      map.layout = layoutOf(free);
      overlay.dataset.layout = map.layout;
      const buttons = buttonsRef.current?.getBoundingClientRect();
      map.buttons = buttons
        ? {
            left: buttons.left - left,
            right: buttons.right - left,
            top: buttons.top - top,
            bottom: buttons.bottom - top,
          }
        : null;
      scene.resize(
        { width, height },
        { left: free.left - left, top: free.top - top, width: free.width, height: free.height },
      );
    };
    const zoomWithWheel = (event: WheelEvent) => {
      // On narrow screens the page scrolls, and the wheel should keep doing that.
      if (!window.matchMedia(wideLayout).matches) return;
      event.preventDefault();
      scene.zoom(Math.exp(event.deltaY * 0.0012));
    };

    measure();
    const { startView: from, newlyLitLevelId: newlyLit } = latest.current;
    scene.jumpTo((area) => (from ? poseFor(from, chart, area) : poseFromAfar(area)));
    if (newlyLit) {
      scene.ignite(newlyLit, ignitionDelay);
      latest.current.onIgnite();
    }
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    stage.addEventListener('wheel', zoomWithWheel, { passive: false });
    sceneRef.current = scene;
    return () => {
      observer.disconnect();
      stage.removeEventListener('wheel', zoomWithWheel);
      scene.destroy();
      sceneRef.current = null;
    };
  }, [chart, hasMotion]);

  useEffect(() => {
    sceneRef.current?.setLights(lights);
  }, [lights, hasMotion]);

  useEffect(() => {
    sceneRef.current?.flyTo(
      (area) => poseFor(view, chart, area),
      flightTimes[view.kind],
      () => latest.current.onArrive(view),
    );
  }, [view, chart, hasMotion]);

  /** Replaces a flight that's still going, so it has to announce the arrival too. */
  function resetView() {
    sceneRef.current?.flyTo(
      (area) => poseFor(view, chart, area),
      resetTime,
      () => onArrive(view),
    );
  }

  function startDrag(event: PointerEvent) {
    drag.current = { isDown: true, hasMoved: false, x: event.clientX, y: event.clientY };
  }

  function moveDrag(event: PointerEvent<HTMLElement>) {
    const { isDown, hasMoved, x, y } = drag.current;
    if (!isDown) {
      if (event.pointerType === 'mouse') lookTowards(event);
      return;
    }
    const [dx, dy] = [event.clientX - x, event.clientY - y];
    if (!hasMoved && Math.hypot(dx, dy) < dragThreshold) return;
    if (!hasMoved) event.currentTarget.setPointerCapture(event.pointerId);
    sceneRef.current?.orbit(-dx * radiansPerPixel, dy * radiansPerPixel);
    drag.current = { isDown: true, hasMoved: true, x: event.clientX, y: event.clientY };
  }

  /** Leans the camera slightly toward the pointer, which is what makes the depth visible. */
  function lookTowards({ clientX, clientY, currentTarget }: PointerEvent<HTMLElement>) {
    const { left, top, width, height } = currentTarget.getBoundingClientRect();
    sceneRef.current?.lean((clientX - left) / width - 0.5, (clientY - top) / height - 0.5);
  }

  function endDrag() {
    drag.current.isDown = false;
  }

  /** Letting go after a drag also fires a click, which shouldn't follow the link under it. */
  function ignoreClickAfterDrag(event: MouseEvent) {
    if (!drag.current.hasMoved) return;
    event.preventDefault();
    event.stopPropagation();
    drag.current.hasMoved = false;
  }

  const focusedGalaxyId = view.kind === 'universe' ? null : focusedGalaxy(view, chart);

  return (
    <>
      <div
        ref={stageRef}
        className="galaxy-map"
        data-view={view.kind}
        aria-hidden="true"
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={ignoreClickAfterDrag}
        // Pressing the mouse on a link would move focus into this hidden region.
        onMouseDown={(event) => event.preventDefault()}
      >
        <canvas ref={canvasRef} className="galaxy-map__sky" />
        <div ref={clearingRef} className="galaxy-map__clearing" />
        <div ref={overlayRef} className="galaxy-map__overlay">
          <svg className="galaxy-map__lines">
            {chart.flatMap(({ galaxy, stars }) =>
              stars
                .slice(1)
                .map((star, index) => (
                  <line
                    key={star.level.id}
                    data-line={`${stars[index]?.level.id} ${star.level.id}`}
                    data-shown={galaxy.id === focusedGalaxyId}
                  />
                )),
            )}
          </svg>
          {galaxies.map((galaxy) => (
            <a
              key={galaxy.id}
              className="map-galaxy"
              data-galaxy={galaxy.id}
              data-shown={view.kind === 'universe'}
              href={galaxyHref(galaxy.id)}
              tabIndex={-1}
              draggable={false}
            >
              <span className="map-galaxy__name">{galaxy.name}</span>
            </a>
          ))}
          {signaled.map((incident, spot) => {
            const { id, title, difficulty } = incident;
            return (
              // The map places the element of each spot, whichever Incident is in it.
              <a
                key={spot}
                className="map-signal"
                data-signal={spot}
                data-shown={view.kind === 'universe'}
                data-resolved={isResolved(incident)}
                data-next={id === nextIncident?.id}
                href={incidentHref(id)}
                style={{ color: difficultyColors[difficulty] }}
                tabIndex={-1}
                draggable={false}
              >
                <SignalGlyph difficulty={difficulty} isResolved={isResolved(incident)} />
                <span className="map-signal__name">{title}</span>
              </a>
            );
          })}
          {chart.map(({ galaxy, constellation }) => (
            <button
              key={`${galaxy.id}/${constellation.id}`}
              type="button"
              className="map-constellation"
              data-constellation={`${galaxy.id}/${constellation.id}`}
              data-shown={galaxy.id === focusedGalaxyId && view.kind === 'galaxy'}
              tabIndex={-1}
              onClick={() => onOpenConstellation(constellation.id)}
            >
              {constellation.name}
            </button>
          ))}
          {chart.flatMap(({ galaxy, stars }) =>
            stars.map(({ level }) => (
              <a
                key={level.id}
                className="map-star"
                data-star={level.id}
                data-shown={galaxy.id === focusedGalaxyId}
                data-highlighted={highlightedLevelId === level.id}
                href={levelHref(level.id)}
                style={{ color: difficultyColors[level.difficulty] }}
                tabIndex={-1}
                draggable={false}
                onPointerEnter={() => onHighlight(level.id)}
                onPointerLeave={() => onHighlight(null)}
                onClick={(event) => {
                  if (!hasMotion || !isPlainClick(event)) return;
                  event.preventDefault();
                  onTravel(level.id);
                }}
              >
                <span className="map-star__body">
                  <StarGlyph
                    difficulty={level.difficulty}
                    isLit={bestScores[level.id] !== undefined}
                    isPerfect={bestScores[level.id] === 100}
                  />
                </span>
                <span className="map-star__name">{level.title}</span>
              </a>
            )),
          )}
        </div>
      </div>
      <MapControls
        ref={buttonsRef}
        onZoom={(factor) => sceneRef.current?.zoom(factor)}
        onReset={resetView}
      />
    </>
  );
}

function focusedGalaxy(
  view: Exclude<MapView, { kind: 'universe' }>,
  chart: readonly ChartedConstellation<LevelSummary>[],
): string | undefined {
  if (view.kind !== 'star') return view.galaxyId;
  return chart.find(({ stars }) => stars.some(({ level }) => level.id === view.levelId))?.galaxy.id;
}

/** Measured again when the page changes size, and read on every frame. */
interface MapShape {
  width: number;
  layout: MapLayout;
  /** The space taken by the buttons in the corner. */
  buttons: Box | null;
}

/**
 * Keeps the links over their stars. This runs every frame, so it writes to the elements
 * directly instead of going through React.
 */
function overlayPlacer(
  overlay: HTMLElement,
  chart: readonly ChartedConstellation<LevelSummary>[],
  currentView: () => MapView,
  map: Readonly<MapShape>,
): (lens: Lens, isFlying: boolean) => void {
  const find = (attribute: string, id: string) =>
    overlay.querySelector<HTMLElement>(`[data-${attribute}="${id}"]`);
  const stars = chart.flatMap(({ stars }) =>
    stars.map(({ level, position }) => ({
      id: level.id,
      position,
      element: find('star', level.id),
    })),
  );
  const labels = chart.map(({ galaxy, constellation, stars }) => ({
    galaxy,
    starIds: stars.map(({ level }) => level.id),
    element: find('constellation', `${galaxy.id}/${constellation.id}`),
  }));
  const galaxyLinks = galaxies.map((galaxy) => ({ galaxy, element: find('galaxy', galaxy.id) }));
  const signals = Array.from({ length: signalRoom }, (_, index) => ({
    index,
    element: find('signal', String(index)),
  }));
  const lines = [...overlay.querySelectorAll<SVGLineElement>('[data-line]')].map((element) => ({
    element,
    ends: (element.dataset.line ?? '').split(' '),
  }));

  const placeStarNames = starNamePlacer(overlay, chart);
  const sizeOf = sizeReader();

  return (lens, isFlying) => {
    const points = new Map(stars.map(({ id, position }) => [id, project(position, lens)]));
    for (const { id, element } of stars) {
      const point = points.get(id);
      if (!element || !point) continue;
      element.style.transform = `translate(${point.x}px, ${point.y}px)`;
      element.style.visibility = point.isInFront ? '' : 'hidden';
      element.style.setProperty(
        '--zoom',
        Math.min(1.5, Math.max(0.75, point.scale / 48)).toFixed(3),
      );
    }
    for (const { galaxy, starIds, element } of labels) {
      const named = starIds.flatMap((id) => points.get(id) ?? []);
      if (!element || named.length === 0) continue;
      const heights = named.map(({ y }) => y);
      const x = named.reduce((sum, point) => sum + point.x, 0) / named.length;
      // Outside the constellation, on the side facing away from the core.
      const isBelowCore = (named[0]?.y ?? 0) > project(galaxy.center, lens).y;
      const y = isBelowCore ? Math.max(...heights) + labelGap : Math.min(...heights) - labelGap;
      const { width, height } = sizeOf(element);
      const nudge = map.buttons
        ? nudgeOffButtons(
            {
              left: x - width / 2,
              right: x + width / 2,
              top: y - height / 2,
              bottom: y + height / 2,
            },
            map.buttons,
          )
        : 0;
      element.style.transform = `translate(${x + nudge}px, ${y}px) translate(-50%, -50%)`;
    }
    for (const { galaxy, element } of galaxyLinks) {
      if (!element) continue;
      const { x, y, scale } = project(galaxy.center, lens);
      element.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
      element.style.setProperty('--reach', `${Math.min(900, galaxy.radius * scale).toFixed(1)}px`);
    }
    for (const { index, element } of signals) {
      const position = signalPosition(index, map.layout);
      if (!element || !position) continue;
      const { x, y, isInFront } = project(position, lens);
      element.style.transform = `translate(${x}px, ${y}px)`;
      element.style.setProperty('--nudge', `${nameNudge(x, map.width).toFixed(1)}px`);
      element.style.visibility = isInFront ? '' : 'hidden';
    }
    for (const { element, ends } of lines) {
      const [from, to] = ends.map((id) => points.get(id));
      if (!from || !to) continue;
      element.setAttribute('x1', String(from.x));
      element.setAttribute('y1', String(from.y));
      element.setAttribute('x2', String(to.x));
      element.setAttribute('y2', String(to.y));
    }
    placeStarNames(points, isFlying ? null : currentView());
  };
}

/** Reads an element's size once, and again after the font has arrived. */
function sizeReader(): (element: HTMLElement) => { width: number; height: number } {
  let sizes = new Map<HTMLElement, { width: number; height: number }>();
  void document.fonts?.ready.then(() => (sizes = new Map()));

  return (element) => {
    const known = sizes.get(element);
    if (known) return known;
    const size = { width: element.offsetWidth, height: element.offsetHeight };
    sizes.set(element, size);
    return size;
  };
}

/** Names the stars of the open constellation once the camera has come to rest. */
function starNamePlacer(
  overlay: HTMLElement,
  chart: readonly ChartedConstellation<LevelSummary>[],
): (points: ReadonlyMap<string, ScreenPoint>, view: MapView | null) => void {
  const constellations = chart.map(({ galaxy, constellation, stars }) => ({
    galaxyId: galaxy.id,
    constellationId: constellation.id,
    names: stars.flatMap(({ level }, index) => {
      const star = overlay.querySelector<HTMLElement>(`[data-star="${level.id}"]`);
      const name = star?.querySelector<HTMLElement>('.map-star__name');
      const side: NameSlot['side'] = index % 2 === 0 ? 'below' : 'above';
      return star && name ? [{ id: level.id, star, name, side }] : [];
    }),
  }));
  let slots = new Map<string, NameSlot>();
  let areFitted = false;
  // Names measured before the font arrived have to be measured again.
  void document.fonts?.ready.then(() => (areFitted = false));

  return (points, view) => {
    if (!areFitted) {
      for (const { name } of constellations.flatMap(({ names }) => names)) fitToText(name);
      areFitted = true;
    }
    const open = constellations.find(
      ({ galaxyId, constellationId }) =>
        view?.kind === 'constellation' &&
        view.galaxyId === galaxyId &&
        view.constellationId === constellationId,
    );
    const named = (open?.names ?? []).flatMap(({ id, name, side }) => {
      const point = points.get(id);
      if (!point?.isInFront) return [];
      const { offsetWidth: width, offsetHeight: height } = name;
      return [{ id, x: point.x, y: point.y, width, height, side }];
    });
    slots = placeNames(named, slots);
    for (const { id, star, name } of constellations.flatMap(({ names }) => names)) {
      const slot = slots.get(id);
      star.dataset.named = String(slot !== undefined);
      // A name that's fading out stays where it was.
      if (!slot) continue;
      name.dataset.side = slot.side;
      name.style.setProperty('--offset', `${nameOffset(slot, name.offsetHeight)}px`);
    }
  };
}

/** A wrapped name is as wide as its longest line could be. This trims it to the text it holds. */
function fitToText(name: HTMLElement) {
  name.style.removeProperty('width');
  const text = document.createRange();
  text.selectNodeContents(name);
  const width = text.getBoundingClientRect?.().width ?? 0;
  if (width > 0) name.style.width = `${Math.ceil(width) + 1}px`;
}
