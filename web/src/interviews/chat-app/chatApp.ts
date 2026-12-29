import { orderConfirmations } from '../../catalog/blueprints.ts';
import { chatAppSummary } from '../../catalog/interviews.ts';
import type { Interview } from '../interview.ts';
import { lab, lesson } from '../practiceLinks.ts';

const realTime = lesson('system-real-time');
const messageOrder = lesson('system-message-order');
const idempotency = lesson('system-idempotency');
const sharding = lesson('system-splitting-data');
const monitoring = lesson('system-health');
const fiveSteps = lesson('system-five-steps');
const estimation = lesson('system-estimating');

export const chatApp: Interview = {
  ...chatAppSummary,
  steps: {
    1: {
      prompt: 'Think of the chat app you use yourself. What does ours have to do?',
      minutes: 5,
      points: [
        {
          id: 'functional',
          text: 'People send text messages to one person or a group, and see their earlier messages on every device.',
          why: 'These are the functional requirements. Agree on the largest group too, say 200 people, because it changes the design.',
          practice: fiveSteps,
        },
        {
          id: 'left-out',
          text: 'Calls, pictures, search and public channels are left out.',
          why: 'A channel with a million readers is closer to a news feed than to a chat. Say so, and move on.',
          practice: fiveSteps,
        },
        {
          id: 'offline',
          text: 'Someone who’s offline gets everything they missed when they come back.',
          why: 'Phones are offline all the time, so this is an ordinary case and not an error.',
          practice: realTime,
        },
        {
          id: 'fast',
          text: 'When both people are online, 99 of 100 messages arrive within half a second. That’s the p99.',
          why: 'This is a non-functional requirement with a number. It rules out polling, which is asking the server for news every few seconds.',
          practice: monitoring,
        },
        {
          id: 'order-and-durable',
          text: 'Everyone in a chat sees the messages in the same order, and a message that shows as sent is never dropped.',
          why: 'People answer each other, so the order carries meaning. It only has to hold within one chat.',
          practice: messageOrder,
        },
      ],
      followUps: [
        {
          question: 'If something is down, may the app show old messages?',
          answer:
            'Yes, the ones on the phone are fine to read. For sending, be honest: show the message as waiting, and as sent only once the server has saved it.',
        },
        {
          question: 'Should everyone see who’s online?',
          answer:
            'That’s called presence, and I’d leave it out at first. It changes far more often than people write, and nobody loses anything when it’s wrong. If it’s needed, update it at most every half minute, and only for the chats someone has open.',
        },
      ],
    },
    2: {
      prompt:
        '10 million people use it every day. Each sends 40 messages, and at the busiest time one in five has it open. How big is this?',
      minutes: 3,
      points: [
        {
          id: 'messages',
          text: '400 million messages a day are about 4,600 a second on average, and 14,000 at the peak.',
          why: 'A day has 86,400 seconds. The peak is a guess, three times the average.',
          practice: estimation,
        },
        {
          id: 'connections',
          text: '2 million connections are open at once. At 50,000 for each server, that’s 40 servers.',
          why: 'This number decides the design. How many a server can hold is a guess to test. With more on each, fewer servers are needed, and more phones have to connect again when one dies.',
          practice: realTime,
        },
        {
          id: 'deliveries',
          text: 'Each message goes to every member of its chat. With five on average, that’s 70,000 deliveries a second at the peak.',
          why: 'Counting only the messages sent makes it look five times smaller.',
          practice: lesson('system-fan-out'),
        },
        {
          id: 'storage',
          text: 'At 200 bytes each, the messages need 80 GB a day, or about 29 TB a year.',
          why: 'That’s more than you want in one database, so it has to be split sooner or later.',
          practice: estimation,
        },
      ],
      followUps: [
        {
          question: 'Do you have to keep all of it at hand?',
          answer:
            'No. People read the newest messages of a chat and seldom scroll far back. Keep old ones on cheaper, slower storage, and accept that opening them takes a second.',
        },
      ],
    },
    3: {
      prompt: 'What do the app and the server say to each other, and what do you store?',
      minutes: 7,
      points: [
        {
          id: 'websocket',
          text: 'The app keeps a WebSocket open, sends messages over it and gets them from it.',
          why: 'Both sides talk all the time. With server-sent events, every message sent would need a request of its own.',
          practice: realTime,
        },
        {
          id: 'client-id',
          text: 'The app gives each message an id of its own before it sends it.',
          why: 'If the acknowledgement gets lost, it sends the message again with the same id, and the server saves it only once. The id is an idempotency key.',
          practice: idempotency,
        },
        {
          id: 'sequence',
          text: 'The server numbers the messages in each chat: 1, 2, 3. The number is stored with the message, and it decides the order.',
          why: 'The clocks of two phones don’t agree, so their times can’t decide it.',
          practice: messageOrder,
        },
        {
          id: 'catch-up',
          text: 'A second call gets the messages of a chat after a number. The app uses it whenever it connects again.',
          why: 'The same call loads the history. A gap in the numbers tells the app that something is missing.',
          practice: realTime,
        },
        {
          id: 'read-up-to',
          text: 'For each person in a chat, store two numbers: delivered up to, and read up to.',
          why: 'Two numbers take the place of a mark on every message for every member.',
          practice: messageOrder,
        },
      ],
      followUps: [
        {
          question: 'How do you find all the chats someone is in?',
          answer:
            'With a table of members, one row for each person and chat, indexed both ways. Who is in this chat? Which chats am I in? The second question is asked every time the app starts.',
        },
        {
          question: 'Someone deletes a message. What happens to it?',
          answer:
            'Its text is replaced with a mark that it’s gone, called a tombstone, and it keeps its place in the chat. The deletion is sent like a new message, with the next number, and says which one it removes. A phone that was offline asks for everything after its last number, so it learns about the deletion too. If the deletion had no number of its own, that phone would show the message forever.',
        },
      ],
    },
    4: {
      prompt: 'Draw it, and follow one message from Ana’s phone to Ben’s.',
      minutes: 10,
      points: [
        {
          id: 'chat-servers',
          text: 'Phones connect through a load balancer to chat servers, and each server keeps the connections it holds in memory.',
          why: 'These servers aren’t stateless, so keep them simple. Everything that has to survive a restart is stored elsewhere.',
          practice: lesson('system-load-balancing'),
        },
        {
          id: 'save-first',
          text: 'Ana’s server saves the message with its number, and then tells her phone that it’s sent.',
          why: 'If it acknowledged the message first and then crashed, the message would be gone while her phone says it was sent.',
          practice: lab(orderConfirmations),
        },
        {
          id: 'find-ben',
          text: 'It publishes the message, and the server that holds Ben’s connection passes it on. This is pub/sub.',
          why: 'Ana and Ben are usually on different servers.',
          practice: realTime,
        },
        {
          id: 'push',
          text: 'If Ben isn’t connected, his phone gets a push notification through Apple or Google.',
          why: 'A phone closes the connection when the app isn’t open. The notification can arrive late or never, so the app still asks for what it missed.',
          practice: realTime,
        },
        {
          id: 'delivered',
          text: 'Ben’s phone confirms what it received. Only then does Ana see “delivered”.',
          why: 'Writing to a connection doesn’t prove that anything arrived. The phone may have gone offline a second ago.',
          practice: lesson('system-queues'),
        },
      ],
      alternative:
        'You could also keep a table of who is connected to which server, and send each message only there. Nobody handles messages that aren’t for them, which matters with many servers. The cost is a table that changes with every connection, and that’s wrong for a moment whenever someone moves to another server.',
      followUps: [
        {
          question: 'What if the server crashes after saving the message and before publishing it?',
          answer:
            'Nothing is lost, only late. When the next message comes, Ben’s app sees a gap in the numbers and asks for what’s missing. If it was the last message, there’s no gap to see, so the app also asks for the latest number now and then.',
        },
        {
          question: 'What changes with end-to-end encryption?',
          answer:
            'The server passes on text it can’t read. So it can’t search messages or show their text in a notification, and the app has to do that. In most designs, each device has its own keys, so a new laptop can’t read old messages until another device or a backup passes them on. The server still sees who writes to whom, and when.',
        },
      ],
    },
    5: {
      prompt: 'What breaks first, and what would you do about it?',
      minutes: 20,
      points: [
        {
          id: 'server-dies',
          text: 'A chat server dies, and 50,000 phones connect again at the same moment. This is a thundering herd.',
          why: 'Let each phone wait a random time first, and longer after each failure. That’s exponential backoff with jitter. Keep enough spare servers to take them in.',
          practice: lesson('system-retries'),
        },
        {
          id: 'same-time',
          text: 'Two people write to the same chat at the same moment, through different servers, and both messages get number 57.',
          why: 'One place has to give out the numbers for a chat: the database, with a unique key on chat and number, or one owner for each chat.',
          practice: lesson('db-lost-updates'),
        },
        {
          id: 'shard-by-chat',
          text: 'The messages grow by 29 TB a year, before copies and indexes. That outgrows one database, so shard them by chat.',
          why: 'Reading a chat then asks one shard, and its order is decided in one place. Sharded by sender, every chat would be spread over several.',
          practice: sharding,
        },
        {
          id: 'receipts',
          text: 'In a group of 200, one message brings back up to 200 read receipts, and each goes to everybody. That’s about 40,000 deliveries.',
          why: 'Send “read up to 57” once every few seconds, not for each message. In large groups, show only a count, and get the names when someone asks.',
          practice: lesson('system-fan-out'),
        },
        {
          id: 'watch',
          text: 'Watch the time from sent to delivered, the number of open connections, and how often phones connect again.',
          why: 'When delivery stops, no request fails. Fewer errors than usual can be a sign that nobody is connected.',
          practice: monitoring,
        },
      ],
      alternative:
        'For the numbers, one owner for each chat is as good a choice as the database. All messages of a chat go to one server, which counts in memory and saves them in order. That’s faster for a busy chat. The cost is moving that chat to another server when its owner dies. Two servers may both believe they own it for a moment, so the unique key stays as a safety net.',
      followUps: [
        {
          question: 'How do you release a new version of the chat servers?',
          answer:
            'A few at a time. Each stops taking new connections and closes its own over several minutes, so the phones move to others without a rush. This is connection draining. Nobody misses a message, because they ask for what came after their last number.',
        },
        {
          question: 'Now somebody wants a channel with a million readers.',
          answer:
            'That’s another problem. A million deliveries for each message would block the chats. I’d let readers load the channel when they open it, which is fan-out on read, show new messages only to people who have it open, and leave out read receipts.',
        },
      ],
    },
  },
  commonMistakes: [
    'Saying “WebSockets” and stopping there. The hard part is what happens when the connection is gone.',
    'Sorting messages by the time on each phone.',
    'Showing “delivered” when the server has sent something, and not when the phone has confirmed it.',
  ],
};
