import { rateLimiterSummary } from '../../catalog/interviews.ts';
import type { Interview } from '../interview.ts';
import { lesson } from '../practiceLinks.ts';

const rateLimiting = lesson('system-rate-limits');
const estimation = lesson('system-estimating');
const loadBalancing = lesson('system-load-balancing');
const lostUpdates = lesson('db-lost-updates');
const apiDesign = lesson('system-api-design');
const sharding = lesson('system-splitting-data');
const monitoring = lesson('system-health');

export const rateLimiter: Interview = {
  ...rateLimiterSummary,
  steps: {
    1: {
      prompt: 'Before you pick an algorithm, what do you want to know?',
      minutes: 6,
      points: [
        {
          id: 'purpose',
          text: 'It keeps one customer from slowing the API down for everyone else.',
          why: 'Ask what the limit is for. Stopping a runaway script can be roughly right. Selling a plan with 600 requests a minute can’t.',
          practice: rateLimiting,
        },
        {
          id: 'who',
          text: 'A caller is an API key. The limit is 600 requests a minute, and it can differ for each plan.',
          why: 'Many people can share one IP address, and an attacker can have thousands. Before sign-in, the address may be all you have.',
          practice: rateLimiting,
        },
        {
          id: 'told',
          text: 'A refused caller is told so, and when to try again.',
          why: 'Without that, clients keep trying, and a refused customer writes to support.',
          practice: rateLimiting,
        },
        {
          id: 'fast',
          text: 'The check adds at most a few milliseconds to a request.',
          why: 'This is a non-functional requirement. Every request pays for it, including the ones that are nowhere near the limit.',
          practice: monitoring,
        },
        {
          id: 'when-down',
          text: 'If the limiter is down, the API keeps working.',
          why: 'This is called failing open. A limiter that protects the API shouldn’t be able to take it down. For password guesses, choose the opposite, which is failing closed.',
          practice: rateLimiting,
        },
      ],
      followUps: [
        {
          question: 'Does the limit have to be exact?',
          answer:
            'Not for protection. If somebody gets 650 requests through and not 600, nobody is hurt. That allows cheaper designs, so it’s worth asking.',
        },
      ],
    },
    2: {
      prompt:
        'We have 200,000 customers, and 40,000 requests a second at the peak, on 20 servers. What does that tell you?',
      minutes: 4,
      points: [
        {
          id: 'checks',
          text: 'Every request needs a check, so that’s 40,000 checks a second.',
          why: 'Each one is a tiny operation in memory, and one Redis server handles around 100,000 simple ones a second. A database on disk would be working mostly for the limiter.',
          practice: estimation,
        },
        {
          id: 'small',
          text: 'Two numbers for each customer, at about 100 bytes, are 20 MB for all of them.',
          why: 'Memory isn’t the problem, as long as you don’t keep every request.',
          practice: estimation,
        },
        {
          id: 'log',
          text: 'Keeping the time of each request would take 600 times 8 bytes for each customer, or about 1 GB.',
          why: 'It still fits, and it’s 50 times as much. This is what an exact count costs.',
          practice: rateLimiting,
        },
        {
          id: 'everyone',
          text: 'If all customers used their full limit, that would be 2 million requests a second, 50 times the peak.',
          why: 'So a limit for each customer doesn’t protect the servers from everybody at once. That needs a second limit.',
          practice: rateLimiting,
        },
      ],
      followUps: [
        {
          question: 'How much does the check slow a request down?',
          answer:
            'In the server’s own memory, next to nothing. With a shared store in the same data center, about half a millisecond for the round trip. If the store is across an ocean, it’s 100 milliseconds, so each region needs its own.',
        },
      ],
    },
    3: {
      prompt: 'What goes in, what comes out, and what do you store for each customer?',
      minutes: 8,
      points: [
        {
          id: 'call',
          text: 'One call: may this key make a request that costs this much? It returns yes or no, what’s left, and how long to wait.',
          why: 'With a cost in the call, a search across ten years of data can count for more than a lookup.',
          practice: rateLimiting,
        },
        {
          id: 'token-bucket',
          text: 'A token bucket: 600 tokens a minute, 10 a second, and room for 50. For each key, store the tokens left and the time of the last change.',
          why: 'The refill sets the average, and the size sets the largest burst. In one busy minute that’s up to 650 requests, the burst and the refill. If 600 has to hold in every minute, use a sliding window.',
          practice: rateLimiting,
        },
        {
          id: 'compare',
          text: 'The others: a fixed window lets up to twice the limit through around the turn of a minute. A sliding window log is exact and needs the most memory.',
          why: 'Naming what you didn’t choose, and why, is what this step is about. A sliding window counter sits in between: two numbers, and close to exact.',
          practice: rateLimiting,
        },
        {
          id: 'answer',
          text: 'A refusal is a 429 with a Retry-After header.',
          why: 'It’s the standard status for this, and good client libraries wait by themselves.',
          practice: apiDesign,
        },
        {
          id: 'rules',
          text: 'The limits of each plan are settings, stored apart from the counts. Servers keep a copy and refresh it every minute or so.',
          why: 'They change rarely and are read all the time. Somebody will want to raise one customer’s limit without a release.',
          practice: lesson('system-caching'),
        },
      ],
      followUps: [
        {
          question: 'What happens to customers who don’t come back?',
          answer:
            'Their entry expires. A bucket that has had time to fill up is the same as no bucket, so I can let it go after that. Here that’s five seconds, and a minute is a safe choice.',
        },
      ],
    },
    4: {
      prompt: 'Start with one server. Then show me what changes with twenty.',
      minutes: 12,
      points: [
        {
          id: 'one-server',
          text: 'On one server, the buckets are in its memory, and the check runs before any real work starts.',
          why: 'Refusing should cost next to nothing. If the request has already read from the database, the limit has saved little.',
          practice: rateLimiting,
        },
        {
          id: 'twenty',
          text: 'With twenty servers and a bucket on each, a customer gets up to 20 times the limit.',
          why: 'The load balancer spreads the requests, and no server sees all of them.',
          practice: loadBalancing,
        },
        {
          id: 'shared',
          text: 'So the buckets move to a shared store in memory, such as Redis, and every server asks it.',
          why: 'Now there’s one count for each customer. The cost is a round trip for each request, and one more thing that can be down.',
          practice: rateLimiting,
        },
        {
          id: 'atomic',
          text: 'Reading the bucket and taking a token has to be one atomic step, done inside the store.',
          why: 'If two servers both read “1 left”, both let their request through. This is a race condition. In Redis, a small script does both without anything in between.',
          practice: lostUpdates,
        },
        {
          id: 'where',
          text: 'The check is in the API gateway, or in a piece of code that every server runs first.',
          why: 'In the gateway, refused requests never reach the servers. In the servers, you know more about the request, such as what it will cost.',
          practice: loadBalancing,
        },
      ],
      alternative:
        'You could also keep the counts in each server and share them every second or so. No request waits for a round trip, and the limiter works when the store is down. The cost is that a customer can go over the limit for about a second. For protection against runaway scripts, that’s a good trade.',
      followUps: [
        {
          question: 'Why not send each customer to the same server every time?',
          answer:
            'Then its memory would be enough. But one busy customer makes one server busy, and when a server is added or dies, customers move and their buckets start full. It ties two problems together that are easier apart.',
        },
        {
          question: 'Whose clock do you use for the refill?',
          answer:
            'The store’s. The clocks of twenty servers differ a little, and with their times a bucket could be filled twice or go backward.',
        },
      ],
    },
    5: {
      prompt: 'What goes wrong, and what would you do about it?',
      minutes: 15,
      points: [
        {
          id: 'store-down',
          text: 'The shared store is down or slow. Give the check a timeout of a few milliseconds, let requests through, and send an alert.',
          why: 'Without the timeout, a slow limiter makes every request slow. Until it’s back, a rough limit in each server’s memory is better than none.',
          practice: lesson('system-retries'),
        },
        {
          id: 'single-point',
          text: 'One store is a single point of failure. Keep a replica that can take over.',
          why: 'It may miss the last few counts. For a limiter, that’s fine: a few customers get some extra requests.',
          practice: lesson('system-replicas'),
        },
        {
          id: 'shards',
          text: 'When one store can’t keep up, shard the buckets by API key.',
          why: 'Each check needs one key only, so it never has to ask two shards. A single customer who sends far too much still hits one of them. Let each server remember for a second that this key is refused.',
          practice: sharding,
        },
        {
          id: 'shedding',
          text: 'Everyone stays under their limit, and it’s still too much. Each server also limits how many requests it works on at once.',
          why: 'This is load shedding. Turn away the least important work first, such as reports, before payments.',
          practice: rateLimiting,
        },
        {
          id: 'watch',
          text: 'Watch how many requests are refused, for how many customers, and how long the check takes. Before you switch it on, only log what it would have refused.',
          why: 'If many customers are refused at once, the limit is probably wrong, and not the customers.',
          practice: monitoring,
        },
      ],
      alternative:
        'When the store is down, failing closed is right for some calls. Sign-in and anything that sends text messages cost money or safety when they’re unlimited, so refuse those and let the rest through. The cost is that people can’t sign in while the limiter is down.',
      followUps: [
        {
          question: 'All refused clients come back at the same second. What now?',
          answer:
            'That’s a thundering herd, and Retry-After can cause it if everybody gets the same time. Add a few random seconds to it, and have clients use exponential backoff with jitter. A token bucket helps too, because it refills bit by bit and not all at once.',
        },
        {
          question: 'We now run in three regions. Is the limit still 600?',
          answer:
            'Not exactly. One count for the whole world would add an ocean to many requests, so I’d give each region its own store and a share of the limit, most of it in the customer’s home region. If the shares add up to 600, the total holds, but a customer who moves to another region is refused too early. If each region allows more, the total can go over. If billing needs the exact number, count it afterwards from the logs.',
        },
      ],
    },
  },
  commonMistakes: [
    'Naming an algorithm before asking what the limit is for.',
    'Reading the count and writing it back in two steps.',
    'Letting the limiter take the API down with it.',
  ],
};
