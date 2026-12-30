import { seededRandom } from '../../random.ts';
import { percentile } from '../../simulation/percentile.ts';
import { Simulation } from '../../simulation/simulation.ts';
import { guessesThatOpen, randomCode, shareTaken } from './codes.ts';
import type { Design } from './design.ts';
import { LinkCache } from './linkCache.ts';
import { LinkDatabase } from './linkDatabase.ts';
import { LinkServers } from './linkServers.ts';
import { Log } from './log.ts';
import { activeLinks, morningMinutes, newLinksPerSecond, type Morning } from './morning.ts';
import { Popularity } from './popularity.ts';
import { databaseQueries, requestsPerServer } from './timings.ts';

export const secondsPerSample = 5;
/** "95 of 100 requests" is the usual way to say how slow a site is without its few worst cases. */
const mostRequests = 0.95;
const triesToOpen = 2;
/** A link maker that finds this many codes taken gives up. */
const triesToSave = 10;
/** Scams get reported once they're popular, so one of the better known links goes each time. */
const takenDown = { everySeconds: 30, mostPopular: 10, leastPopular: 40 };
/** When somebody starts trying codes to see what they open. */
const strangerComesAt = 120;
/** The link that's read on air is new, so it comes after the ones people already know. */
export const linkOnAir = activeLinks;

/** Five seconds of the morning. */
export interface Sample {
  /** Seconds since the start, at the end of the five. */
  at: number;
  requests: number;
  poorRequests: number;
  /** 95 of 100 requests took this many seconds or less. A failed one counts as `patience`. */
  answeredWithin: number;
  /** Links the servers needed, wherever they came from. */
  lookups: number;
  lookupsFromCache: number;
  databaseReads: number;
  /** Reads of a link that was being read already. */
  repeatedReads: number;
  linksInCache: number;
  /** From 0, idle, to 1, busy the whole time. */
  serversBusy: number;
  waitingForServers: number;
  databaseBusy: number;
  waitingForDatabase: number;
  /** So far. */
  linksSaved: number;
  /** New links that replaced someone else's or couldn't be saved, so far. */
  linksLost: number;
}

/** A code that belonged to one link and now belongs to another. */
export interface Replaced {
  code: string;
  at: number;
}

/** A link that was taken down, and the last time it still sent someone on. */
export interface TakenDown {
  code: string;
  at: number;
  lastSentAt: number | null;
}

export interface PopularLink {
  code: string;
  clicks: number;
  databaseReads: number;
}

export interface Outcome {
  samples: Sample[];
  log: Log;
  requests: number;
  poorRequests: number;
  answeredWithin: number;
  linksSaved: number;
  replaced: Replaced[];
  /** New links that found no free code, or that the servers were too busy to take. */
  notSaved: number;
  takenDown: TakenDown[];
  popular: PopularLink[];
}

/** Plays one morning against a design. The same two always give the same result. */
export function simulate(design: Design, morning: Morning): Outcome {
  const simulation = new Simulation();
  const random = seededRandom(morning.seed);
  // Codes and link makers have their own luck, so changing them never changes who clicks.
  const codeRandom = seededRandom(morning.seed + 1);
  const log = new Log();
  const servers = new LinkServers(simulation, design.servers);
  const database = new LinkDatabase(simulation, design.onMiss);
  const cache = new LinkCache(activeLinks + 1, design.cachedLinks, design.keepSeconds);
  const popularity = new Popularity(activeLinks);
  const codes = Array.from({ length: activeLinks + 1 }, () =>
    randomCode(design.codeLength, codeRandom),
  );
  const codeOf = (link: number) => codes[link] ?? '';
  const clicksOn = new Uint32Array(activeLinks + 1);
  const removed = new Map<number, TakenDown>();
  const replaced: Replaced[] = [];
  let lookups = 0;
  let lookupsFromCache = 0;
  let linksSaved = 0;
  let notSaved = 0;

  /** The morning starts with the cache as it would be after hours of the usual clicks. */
  function fillCache(): void {
    for (let link = Math.min(design.cachedLinks, activeLinks) - 1; link >= 0; link--) {
      const clicksWhileKept =
        morning.clicksPerSecond * popularity.shareOf(link) * design.keepSeconds;
      if (clicksWhileKept > 1) cache.keep(link, -random() * design.keepSeconds);
    }
  }

  function lookUp(link: number, reply: () => void): void {
    lookups++;
    const readAt = cache.use(link, simulation.now);
    if (readAt !== undefined) {
      lookupsFromCache++;
      noteIfTakenDown(link, readAt);
      return reply();
    }
    database.read(
      link,
      () => {
        cache.keep(link, simulation.now);
        log.write({ at: simulation.now, kind: 'link read', code: codeOf(link) });
      },
      reply,
    );
  }

  function noteIfTakenDown(link: number, readAt: number): void {
    const down = removed.get(link);
    if (!down || readAt >= down.at) return;
    down.lastSentAt = simulation.now;
    log.write({ at: simulation.now, kind: 'taken-down link sent', code: down.code });
  }

  function click(link: number, triesLeft = triesToOpen): void {
    servers.ask(
      (reply) => lookUp(link, reply),
      (ending, took) => {
        const isAnswered = ending === 'answered';
        const kind = isAnswered ? 'link sent' : 'click failed';
        log.write({ at: simulation.now, kind, code: codeOf(link), took });
        if (!isAnswered && triesLeft > 1) click(link, triesLeft - 1);
      },
    );
  }

  function keepClicking(): void {
    const { onAir } = morning;
    const isOnAir = onAir !== null && simulation.now >= onAir.atMinute * 60;
    const link = isOnAir && random() < onAir.share ? linkOnAir : popularity.pick(random());
    clicksOn[link] = (clicksOn[link] ?? 0) + 1;
    click(link);
    simulation.after(-Math.log(1 - random()) / morning.clicksPerSecond, keepClicking);
  }

  function saveLink(reply: () => void, triesLeft = triesToSave): void {
    database.save(() => {
      const at = simulation.now;
      const code = randomCode(design.codeLength, codeRandom);
      const taken = shareTaken(design.codeLength);
      // A counter never gives the same code twice. It can only run out of them.
      const isTaken = design.codes === 'count-up' ? taken === 1 : codeRandom() < taken;
      if (isTaken && design.codes === 'save-anyway') {
        replaced.push({ code, at });
        log.write({ at, kind: 'link replaced', code });
      } else if (isTaken) {
        log.write({ at, kind: 'code taken', code });
        if (triesLeft > 1) return saveLink(reply, triesLeft - 1);
        notSaved++;
        log.write({ at, kind: 'link not saved' });
        return reply();
      } else {
        log.write({ at, kind: 'link saved', code });
      }
      linksSaved++;
      reply();
    });
  }

  function keepMakingLinks(): void {
    servers.ask(saveLink, (ending) => {
      // When someone gives up, the server still saves their link. It never sees one it turned away.
      if (ending !== 'turned away') return;
      notSaved++;
      log.write({ at: simulation.now, kind: 'link turned away' });
    });
    simulation.after(-Math.log(1 - codeRandom()) / newLinksPerSecond, keepMakingLinks);
  }

  function keepTakingDown(): void {
    const { mostPopular, leastPopular, everySeconds } = takenDown;
    const link = mostPopular + Math.floor(codeRandom() * (leastPopular - mostPopular));
    if (!removed.has(link)) {
      const at = simulation.now;
      removed.set(link, { code: codeOf(link), at, lastSentAt: null });
      log.write({ at, kind: 'link taken down', code: codeOf(link) });
    }
    simulation.after(everySeconds, keepTakingDown);
  }

  fillCache();
  keepClicking();
  keepMakingLinks();
  simulation.after(takenDown.everySeconds / 3, keepTakingDown);
  simulation.after(strangerComesAt, () => {
    const opened = guessesThatOpen(design);
    log.write({ at: simulation.now, kind: 'codes guessed', opened });
  });
  if (morning.onAir) {
    simulation.after(morning.onAir.atMinute * 60, () =>
      log.write({ at: simulation.now, kind: 'read on air', code: codeOf(linkOnAir) }),
    );
  }
  if (morning.cacheRestartsAtMinute !== null) {
    simulation.after(morning.cacheRestartsAtMinute * 60, () => {
      cache.clear();
      log.write({ at: simulation.now, kind: 'cache restarted' });
    });
  }

  const totals = () => ({
    requests: servers.requests,
    poorRequests: servers.poorRequests,
    lookups,
    lookupsFromCache,
    databaseReads: database.reads,
    repeatedReads: database.repeatedReads,
    serverSeconds: servers.station.busySeconds,
    databaseSeconds: database.station.busySeconds,
  });
  const samples: Sample[] = [];
  let before = totals();
  for (let at = secondsPerSample; at <= morningMinutes * 60; at += secondsPerSample) {
    simulation.runUntil(at);
    const now = totals();
    const shareOf = (busySeconds: number, places: number) =>
      Math.min(1, busySeconds / (places * secondsPerSample));
    samples.push({
      at,
      requests: now.requests - before.requests,
      poorRequests: now.poorRequests - before.poorRequests,
      answeredWithin: percentile(servers.answerTimes.slice(before.requests), mostRequests),
      lookups: now.lookups - before.lookups,
      lookupsFromCache: now.lookupsFromCache - before.lookupsFromCache,
      databaseReads: now.databaseReads - before.databaseReads,
      repeatedReads: now.repeatedReads - before.repeatedReads,
      linksInCache: cache.size,
      serversBusy: shareOf(
        now.serverSeconds - before.serverSeconds,
        design.servers * requestsPerServer,
      ),
      waitingForServers: servers.station.waiting,
      databaseBusy: shareOf(now.databaseSeconds - before.databaseSeconds, databaseQueries),
      waitingForDatabase: database.station.waiting,
      linksSaved,
      linksLost: replaced.length + notSaved,
    });
    before = now;
  }

  const popular = [linkOnAir, ...Array.from({ length: 10 }, (_, link) => link)]
    .map((link) => ({
      code: codeOf(link),
      clicks: clicksOn[link] ?? 0,
      databaseReads: database.readsOf.get(link) ?? 0,
    }))
    .filter(({ clicks }) => clicks > 0)
    .sort((a, b) => b.clicks - a.clicks);

  return {
    samples,
    log,
    requests: servers.requests,
    poorRequests: servers.poorRequests,
    answeredWithin: percentile(servers.answerTimes, mostRequests),
    linksSaved,
    replaced,
    notSaved,
    takenDown: [...removed.values()],
    popular,
  };
}
