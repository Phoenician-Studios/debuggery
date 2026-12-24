import { newsFeedSummary } from '../../interviews/catalog.ts';
import { PartHeading } from '../../parts/PartHeading.tsx';
import { interviewHref, lessonHref } from '../../practice/practiceRoute.ts';

/** Shown once a design survives both nights. */
export function Walkthrough() {
  return (
    <section className="walkthrough prose" aria-labelledby="walkthrough-heading">
      <PartHeading kind="answer" id="walkthrough-heading">
        How to think it through
      </PartHeading>
      <p>There’s more than one good answer. These two both survive the second night.</p>
      <h3>Slow down the crowd, for $170</h3>
      <p>
        A waiting room lets in 400 people a minute, which is about 7 a second. Limiting who gets in
        is called <strong>admission control</strong>. When seats run short, each of them can pick
        nine times, at two requests a time. So plan for 7 × 18, about 120 requests a second.
      </p>
      <p>
        A request keeps a place on a server busy for 0.06 seconds, and about 0.02 more while the
        database works. With 6 places, one server answers 6 ÷ 0.08 = 75 a second. Two servers can
        keep up. Add one, because one will stop, and one more so you don’t run at the limit. The
        smallest database is enough.
      </p>
      <h3>Let everyone in, for $280</h3>
      <p>
        Without a waiting room, close to 700 requests a second come in during the second minute.
        Eight servers answer about 600, and the line that forms is short enough to clear before
        anyone notices. That’s with the middle database, and with copies of the map, or reading it
        would keep the database busy all by itself. Nobody waits outside. The seats don’t sell any
        faster, though, because the slow part is people paying.
      </p>
      <h3>What both of them need</h3>
      <ul>
        <li>
          <strong>Check and save in one step.</strong> This is an atomic conditional update. A gap
          between reading a seat and saving it is a race condition: someone else can get in between.
          Locking the whole hall closes it too, but then everybody waits for everybody, even for
          different seats. That’s lock contention. Payment needs the same check, because the seat
          may have gone to someone else by then. See{' '}
          <a href={lessonHref('db-lost-updates')}>lost updates</a>.
        </li>
        <li>
          <strong>Keep a seat a little longer than the slowest payer needs.</strong> A hold like
          this is a reservation with a timeout. The slowest payer needs 7½ minutes here, so 8 is the
          least. Shorter takes seats from people who are paying. Much longer leaves them with people
          who’ve gone. With the waiting room, anything up to about 20 works. With open doors it’s
          about 12, because everyone comes at once and most have left by the time a seat is free
          again.
        </li>
        <li>
          <strong>Don’t let the map get old when it’s busy.</strong> A copy of a minute ago sends
          people to seats that are gone, and each miss is two more requests. With the doors open,
          even 5 seconds is too old for eight servers. See{' '}
          <a href={lessonHref('system-caching')}>caching</a>.
        </li>
      </ul>
      <h3>What this leaves out</h3>
      <p>
        How long people wait outside isn’t one of the targets. At 400 a minute, the last of 20,000
        would wait 50 minutes, so a real waiting room tells everyone as soon as the show is sold
        out.
      </p>
      <p>
        Real sales also deal with bots, payment companies that stop answering, slow networks and a
        database that goes down. Here every server is equally fast, and the numbers are made up,
        though they’re the size you’d see in practice. For what to do when the payment company goes
        quiet, read about <a href={lessonHref('system-retries')}>retries</a>.
      </p>
      <h3>Now say it out loud</h3>
      <p>
        An interviewer gives you one sentence, and no form to fill in. Try the same five steps on
        another system in the practice interview{' '}
        <a href={interviewHref(newsFeedSummary.id)}>{newsFeedSummary.title}</a>.
      </p>
    </section>
  );
}
