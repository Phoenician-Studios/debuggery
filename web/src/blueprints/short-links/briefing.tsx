import { count } from '../lab/format.ts';
import { codesInUse, strangersGuesses } from './codes.ts';
import { sums } from './estimate.ts';
import { activeLinks } from './morning.ts';
import { mostGuessesThatOpen, longestCode, takenDownWithinSeconds } from './targets.ts';
import { databaseQueries, requestsPerServer, timings } from './timings.ts';

/** What a player reads before the first run, one design step at a time. */
export const brief = {
  requirements: (
    <>
      <p>
        Radio and podcast hosts read links out loud, so they use a service that makes long links
        short. <code>say.example/k7Rt2</code> sends you on to the full URL. Lately links open
        slowly, and some of them open somebody else’s page.
      </p>
      <p>
        People have to be able to shorten a link, open a short one, and report a scam so it’s taken
        down. Three things must always be true. <strong>Every new link is saved</strong>, and none
        replaces another. Someone who tries {count(strangersGuesses)} codes finds{' '}
        <strong>at most {mostGuessesThatOpen} links</strong>, because some are private. And a link
        that’s taken down <strong>stops within {takenDownWithinSeconds / 60} minutes</strong>.
      </p>
      <p>
        There are also targets for how fast links open, what the morning costs and how long a code
        is. Hosts won’t read out more than <strong>{longestCode} characters</strong>.
      </p>
      <p>
        Accounts, statistics and links that expire are left out. Once a design meets every target,
        it goes through a big show, when one link gets most of the clicks and something stops
        working.
      </p>
    </>
  ),
  facts: (
    <>
      <p>
        Work out how many clicks there are for every new link, what the database can keep up with,
        and how full the codes are.
      </p>
      <h3>The links</h3>
      <ul>
        <li>
          In the {sums.busyHours} busy hours of a day, people click{' '}
          <strong>{sums.clicksADay / 1_000_000} million</strong> times and make{' '}
          <strong>{count(sums.newLinksADay)}</strong> new links.
        </li>
        <li>
          <strong>{codesInUse / 1_000_000} million</strong> links have been made so far. A code uses
          small letters, capitals and digits, which is <strong>62 different characters</strong>.
        </li>
        <li>
          About {count(activeLinks)} links get clicks in a morning. The 1,000 most popular get 76 of
          100 clicks, and the 5,000 most popular get 93.
        </li>
        <li>
          Someone who waits <strong>{timings.patience} seconds</strong> clicks once more.
        </li>
      </ul>
      <h3>The machines</h3>
      <ul>
        <li>
          A server works on <strong>{requestsPerServer} requests at a time</strong>. Each takes{' '}
          <strong>{timings.serverWork} seconds</strong>, plus the time the database needs.
        </li>
        <li>
          The database works on <strong>{databaseQueries} queries at a time</strong>. Reading or
          saving a link takes it <strong>{timings.readLink} seconds</strong>.
        </li>
        <li>
          The cache keeps copies of links in memory, and responds right away when it has the one you
          ask for. Nothing tells it when a link is taken down, so it uses a copy until the copy is
          too old.
        </li>
      </ul>
    </>
  ),
  calls: (
    <>
      <p>The service has three calls:</p>
      <ul>
        <li>
          <strong>Open a link</strong> looks up a code, and redirects the browser to the full URL.
        </li>
        <li>
          <strong>Shorten a link</strong> makes a code and saves it with the full URL.
        </li>
        <li>
          <strong>Take a link down</strong> marks its code as gone.
        </li>
      </ul>
      <p>
        There is one table, <strong>links</strong>, with the code, the full URL and whether it’s
        been taken down. The code is the key, so looking one up is quick.
      </p>
      <p>
        Which call can work with data that’s a little old, and how old may it be? And what should
        happen when a new code is already in the table?
      </p>
    </>
  ),
  firstDesign: (
    <p>
      The team built this for a single radio station: two servers and a small cache. Follow one
      click through it, and then one new link. Then change what you want.
    </p>
  ),
};
