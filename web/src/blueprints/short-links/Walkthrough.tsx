import { lessonHref } from '../../practice/practiceRoute.ts';

/** Shown once a design survives both mornings. */
export function Walkthrough() {
  return (
    <section className="walkthrough prose" aria-labelledby="walkthrough-heading">
      <h2 id="walkthrough-heading">How to think it through</h2>
      <h3>The numbers decide most of it</h3>
      <ul>
        <li>
          <strong>Codes.</strong> With 5 characters there are 916 million codes, and 300 million are
          taken. One in three new links lands on somebody else’s, and one in three guesses opens a
          link. With 6 there are 57 billion, so only 1 in 190 is taken. A guesser finds about 5
          links in 1,000 tries. With 7 it’s safer still, but hosts won’t read them out.
        </li>
        <li>
          <strong>The cache.</strong> There are 810 clicks a second, and the database can read 200
          links. So the cache has to answer three of every four clicks on a normal morning, and more
          during the big show.
        </li>
        <li>
          <strong>Servers.</strong> A click that finds its link in the cache keeps a place busy for
          0.05 seconds. With 20 places, a server answers 20 ÷ 0.05 = 400 a second. The big show
          brings 1,500, so four servers can’t quite do it, because some clicks also wait for the
          database. Five keep up, and a sixth helps clear the line when the cache starts again.
        </li>
      </ul>
      <h3>Two designs that work</h3>
      <p>
        <strong>A smaller cache with older copies, for $210.</strong> Six servers and room for 6,000
        links, each kept for 100 seconds. The database has little to do. A link that’s taken down
        can keep working for up to 100 seconds.
      </p>
      <p>
        <strong>A bigger cache with fresher copies, for $230.</strong> Six servers and room for
        10,000 links, each kept for 30 seconds. The database reads more often, and there’s less room
        for a busier day. A scam stops within half a minute, though.
      </p>
      <h3>What both of them need</h3>
      <ul>
        <li>
          <strong>Save a code on condition that it’s free.</strong> Longer codes make a clash rare,
          but with five new links a second it still happens about once a minute. The database can
          check and save in one step, and then the server picks another code. See{' '}
          <a href={lessonHref('math-collisions')}>collisions</a>.
        </li>
        <li>
          <strong>Codes that don’t follow each other.</strong> A counter never clashes, but anyone
          can count down from their own code and open every link before it.
        </li>
        <li>
          <strong>One request asks for everyone.</strong> When the cache restarts, about a thousand
          people a second want the same link. If each of them asks the database, the reads for that
          one link hold up all the others. This is called a stampede. See{' '}
          <a href={lessonHref('system-caching')}>caching</a>.
        </li>
      </ul>
      <h3>What this leaves out</h3>
      <p>
        A real service would tell the cache when a link is taken down, so copies could be kept for
        hours. It would have caches and servers in many countries, more than one database, and
        limits on how many codes one visitor can try. Here the cache never answers slowly, and the
        numbers are made up, though they’re the size you’d see in practice.
      </p>
    </section>
  );
}
