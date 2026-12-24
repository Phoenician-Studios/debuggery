import { orderConfirmations } from '../../blueprints/catalog.ts';
import { findLesson } from '../../lessons/catalog.ts';
import { blueprintHref, lessonHref } from '../../practice/practiceRoute.ts';
import { newsFeedSummary } from '../catalog.ts';
import type { Interview, PracticeLink } from '../interview.ts';

const lesson = (id: string): PracticeLink => ({
  name: findLesson(id)?.title ?? id,
  href: lessonHref(id),
});

const fanOut = lesson('system-fan-out');
const replicas = lesson('system-replicas');
const caching = lesson('system-caching');
const idempotency = lesson('system-idempotency');
const monitoring = lesson('system-health');
const fiveSteps = lesson('system-five-steps');
const estimation = lesson('system-estimating');
const orderLab: PracticeLink = {
  name: `Lab: ${orderConfirmations.title}`,
  href: blueprintHref(orderConfirmations.id),
};

export const newsFeed: Interview = {
  ...newsFeedSummary,
  steps: {
    1: {
      prompt: 'Where would you like to start?',
      minutes: 5,
      points: [
        {
          id: 'functional',
          text: 'People can post, follow someone, and open a feed of the newest posts from everyone they follow.',
          why: 'These are the functional requirements. Ask whether they’re right before you design anything.',
          practice: fiveSteps,
        },
        {
          id: 'left-out',
          text: 'Search, ads, comments and ranking by interest are left out.',
          why: 'There isn’t time for all of it. Say so, and the interviewer can still object.',
          practice: fiveSteps,
        },
        {
          id: 'fast-and-available',
          text: '99 of 100 feeds open in under half a second (the p99), and the feed keeps opening when a part of the system fails.',
          why: 'These are non-functional requirements. Give them a number where you can, so the design can be checked against them.',
          practice: monitoring,
        },
        {
          id: 'eventual',
          text: 'A new post may take a few seconds to reach followers. Its author sees it right away.',
          why: 'This is eventual consistency with one exception. It allows you to do the slow work later.',
          practice: replicas,
        },
        {
          id: 'durable',
          text: 'Once the app says a post is saved, it survives a server failing.',
          why: 'A feed can be built again from the posts. A lost post can’t.',
          practice: replicas,
        },
      ],
      followUps: [
        {
          question: 'If something is down, would you rather show an old feed or an error?',
          answer:
            'An old feed. Hardly anyone notices that the last few posts are missing, and everyone notices an error. That’s choosing availability over consistency.',
        },
        {
          question: 'Does everyone have to see a post at the same moment?',
          answer:
            'No. Each feed is sorted by time, but one follower can get a post a few seconds before another. In a chat that would be a problem, because people answer each other there.',
        },
      ],
    },
    2: {
      prompt:
        '10 million people use it every day. Each opens the feed five times, and one in ten posts once. How big is this?',
      minutes: 3,
      points: [
        {
          id: 'reads',
          text: '50 million feeds a day are about 600 a second on average, and 3,000 at the peak.',
          why: 'A day has 86,400 seconds. The peak is a guess, five times the average. Say that it’s one.',
          practice: estimation,
        },
        {
          id: 'writes',
          text: '1 million posts a day are about 12 a second, and 60 at the peak.',
          why: 'That’s 50 feeds opened for every post. With so many more reads than writes, make reading cheap.',
          practice: estimation,
        },
        {
          id: 'deliveries',
          text: 'With 200 followers each, those posts have to reach 200 million feeds a day, about 2,300 a second.',
          why: 'This number decides the design. Ask for the average number of followers if nobody gives it to you.',
          practice: fanOut,
        },
        {
          id: 'largest-accounts',
          text: 'A few accounts have millions of followers, and the average hides them.',
          why: 'One post to 5 million followers is as much work to deliver as 25,000 ordinary posts.',
          practice: lesson('system-splitting-data'),
        },
        {
          id: 'storage',
          text: 'At 1 KB each, the posts need about 365 GB a year, without the pictures.',
          why: 'One database can store that. The pictures are far larger, so they belong somewhere else.',
          practice: estimation,
        },
      ],
      followUps: [
        {
          question: 'If you prepare a feed for each person, how much space does that take?',
          answer:
            '500 post ids for each of 10 million people are 5 billion entries. At 16 bytes each that’s 80 GB of plain data. A cache can need several times that, so I’d measure it. It still fits in the memory of a few servers.',
        },
        {
          question: 'Which of these numbers would you ask for, and not guess?',
          answer:
            'How many followers the largest accounts have, and how often people open the feed. Both would change the design. The exact size of a post wouldn’t.',
        },
      ],
    },
    3: {
      prompt: 'What calls does the app make, and what do you store?',
      minutes: 7,
      points: [
        {
          id: 'calls',
          text: 'Three calls: create a post, follow or unfollow someone, and get my feed.',
          why: 'There’s one for each requirement. More would mean that you’re designing something nobody asked for.',
          practice: fiveSteps,
        },
        {
          id: 'cursor',
          text: 'The feed uses cursor pagination: the app sends the id of the last post it showed, and gets the ones after it.',
          why: 'With page numbers, every new post pushes the others down, and people see some of them twice.',
          practice: fanOut,
        },
        {
          id: 'follows',
          text: 'The table of follows is indexed both ways: who do I follow, and who follows me?',
          why: 'Building a feed asks the first question. Delivering a post asks the second.',
          practice: lesson('db-indexes'),
        },
        {
          id: 'ids-only',
          text: 'A prepared feed is a list of post ids, newest first. The posts themselves are stored once.',
          why: 'When someone edits or deletes a post, there’s one place to change.',
          practice: fanOut,
        },
        {
          id: 'pictures',
          text: 'Pictures go to object storage, and the post keeps their address. A CDN delivers them.',
          why: 'Large files are expensive to keep in a database. A CDN is a cache close to the people who look at them.',
          practice: caching,
        },
      ],
      followUps: [
        {
          question: 'What happens to my feed when I unfollow someone?',
          answer:
            'When the feed is opened, leave out posts by people I don’t follow any more. Removing them from the prepared feed can happen later.',
        },
        {
          question:
            'The answer to “create a post” gets lost, and the app sends it again. What now?',
          answer:
            'The app gives the post an idempotency key before it sends it, and sends the same key again. The server saves a post for each key only once.',
        },
      ],
    },
    4: {
      prompt: 'Draw it, and follow one post from its author to a follower.',
      minutes: 10,
      points: [
        {
          id: 'simplest',
          text: 'Start with the simplest version: a load balancer, a few servers, one database, and a query that collects the feed.',
          why: 'It works, and it shows what has to change. At 3,000 feeds a second, that query has to combine the posts of 200 people every time.',
          practice: lesson('system-load-balancing'),
        },
        {
          id: 'save-first',
          text: 'A new post is saved in the database, and then the author gets an answer.',
          why: 'From there on the post survives a crash of the app, and everything else can happen later.',
          practice: orderLab,
        },
        {
          id: 'fan-out-on-write',
          text: 'A job goes onto a queue, and workers add the post’s id to the feed of every follower. This is fan-out on write.',
          why: 'The work is done once, when nobody is waiting for it. The queue absorbs the peaks.',
          practice: fanOut,
        },
        {
          id: 'feed-cache',
          text: 'The prepared feeds are in a cache, such as Redis. Opening a feed gets the ids from there, and then the posts.',
          why: 'Two quick lookups take the place of a slow query, for the call people make most.',
          practice: caching,
        },
      ],
      alternative:
        'Fan-out on read is also a good answer, if people follow only a few others or post about as often as they read. There’s no queue and no second copy of the data. The cost is that every opened feed does all the work, so the database has to keep up with that at the peak.',
      followUps: [
        {
          question: 'What if the server stops after saving the post, and before it sends the job?',
          answer:
            'Then no follower ever sees the post. Save the job in the same transaction as the post, and let another process pass it on to the queue. This is called a transactional outbox.',
        },
        {
          question: 'What does someone cost you who hasn’t opened the app for a year?',
          answer:
            'Every post by the people they follow is still added to their feed. Stop doing that after a month without a visit, and collect their feed from the posts when they come back.',
        },
      ],
    },
    5: {
      prompt: 'What breaks first, and what would you do about it?',
      minutes: 20,
      points: [
        {
          id: 'celebrity',
          text: 'One post by an account with 5 million followers fills the queue, and everyone else’s posts wait behind it.',
          why: 'Don’t copy the posts of accounts that large. Add them when a feed is opened. This is a hybrid of fan-out on write and on read.',
          practice: fanOut,
        },
        {
          id: 'own-posts',
          text: 'Authors don’t see their own post, because the workers haven’t got to it or a replica is behind.',
          why: 'Add someone’s own newest posts when they open their feed, read from the primary. This is read-your-writes consistency.',
          practice: replicas,
        },
        {
          id: 'empty-cache',
          text: 'The cache restarts empty, and every feed that people open has to be built again at the same time. This is a cache stampede.',
          why: 'The feeds are derived data, so nothing is lost. But the database can’t build them all at once. Limit how many it builds at a time, and keep a replica of the cache.',
          practice: caching,
        },
        {
          id: 'job-twice',
          text: 'A worker stops halfway through the followers, and another one starts the job again.',
          why: 'Adding the same post to a feed twice has to change nothing. That makes the job idempotent.',
          practice: idempotency,
        },
        {
          id: 'watch',
          text: 'Watch how long it takes until a post has reached its last follower, and how old the oldest job in the queue is.',
          why: 'Both usually grow before anyone complains. The servers and the database can look healthy all the while.',
          practice: monitoring,
        },
      ],
      alternative:
        'You could also give the large accounts a queue and workers of their own. Ordinary posts never wait behind them, and there’s still only one way into a feed. The cost is all that copying, and that some of their followers get the post minutes after others.',
      followUps: [
        {
          question: 'Now a post has to show up within one second. What changes?',
          answer:
            'The workers have to keep up even at the peak, so you need more of them, and a lower limit for what counts as a large account. An app that’s open can’t wait until someone refreshes it, so the server has to push new posts to it, for example over a WebSocket.',
        },
        {
          question: 'You have a tenth of the budget. What goes first?',
          answer:
            'The prepared feeds of people who rarely visit. Then shorter feeds, with 100 ids and not 500. The posts stay as they are, because they’re what you can’t build again.',
        },
      ],
    },
  },
  commonMistakes: [
    'Drawing boxes before asking what the feed has to promise.',
    'Naming fan-out on write as the answer, without saying for whom it fails.',
    'Sharding the database before the numbers ask for it.',
  ],
};
