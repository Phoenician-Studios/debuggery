import { writeInstructions } from '../src/instructions.ts';
import { modelSettings } from '../src/modelSettings.ts';
import { openTestFerries } from '../support/testFerries.ts';
import { seededRandom } from './random.ts';

/** How many people used the chat on each day, from one Wednesday to the next. */
const conversationsPerDay: [day: string, count: number][] = [
  ['2026-11-11', 121],
  ['2026-11-12', 118],
  ['2026-11-13', 133],
  ['2026-11-14', 142],
  ['2026-11-15', 127],
  ['2026-11-16', 115],
  ['2026-11-17', 119],
  ['2026-11-18', 124],
];

const shorterResponses = { settings: { ...modelSettings, maxOutputTokens: 120 } };
const withoutTime = (now: Date) => writeInstructions(now).replace(/^It is .*\n\n/, '');
const withoutDogs = (now: Date) => withoutTime(now).replace(/Dogs travel free[^]*?\n\n/, '');

/** What was running when, with the earlier version of whatever a later deploy changed. */
const deploys = [
  { id: '95', at: '2026-11-02T10:00:00Z', ...shorterResponses, writeInstructions: withoutDogs },
  { id: '96', at: '2026-11-17T17:12:00Z', ...shorterResponses, writeInstructions: withoutTime },
  { id: '97', at: '2026-11-17T17:31:00Z', writeInstructions: withoutTime },
  { id: '98', at: '2026-11-17T17:54:00Z' },
  { id: '99', at: '2026-11-17T18:20:00Z' },
];

const questions = [
  'When is the next ferry to Heron Island?',
  'How much is a ticket for two adults and a child of nine?',
  'Can I bring my car, and do I need a reservation for it?',
  'What happens to my ticket if the weather is bad?',
  'How long does it take to get to Tarn Island from Port Merrin?',
];

interface Question {
  at: Date;
  conversation: string;
  question: string;
  /** How long the response would be if nothing cut it off, in tokens. */
  length: number;
}

/** Everybody's questions, in the order they came in. People need a minute or two between them. */
function questionsOf(days: typeof conversationsPerDay): Question[] {
  const random = seededRandom(20_261_111);
  const between = (low: number, high: number) => Math.round(low + random() * (high - low));
  let number = 4100;
  return days
    .flatMap(([day, count]) => {
      const opens = Date.parse(`${day}T06:00:00Z`);
      return Array.from({ length: count }, () => {
        number += 1;
        const conversation = `C-${number}`;
        let time = opens + between(0, 15 * 3_600_000);
        return Array.from({ length: between(3, 5) }, (): Question => {
          time += between(40_000, 130_000);
          const question = questions[between(0, questions.length - 1)] ?? '';
          return { at: new Date(time), conversation, question, length: between(40, 230) };
        });
      }).flat();
    })
    .sort((a, b) => a.at.getTime() - b.at.getTime());
}

/** Plays a week of conversations, with the deploys of Tuesday evening in between. */
export async function runOneWeek() {
  const ferries = openTestFerries('2026-11-11T00:00:00Z');
  const { log, provider, startAssistant, moveTo } = ferries;
  const waiting = [...deploys];
  let assistant = startAssistant();
  for (const { at, conversation, question, length } of questionsOf(conversationsPerDay)) {
    while (waiting[0] && Date.parse(waiting[0].at) <= at.getTime()) {
      const [{ id, at: deployedAt, ...earlier }] = waiting.splice(0, 1) as [(typeof deploys)[0]];
      moveTo(new Date(deployedAt));
      log.info('assistant started', { deploy: id });
      assistant = startAssistant(earlier);
    }
    moveTo(at);
    provider.nextLength = length;
    await assistant.respond(conversation, question);
  }
  return ferries;
}
