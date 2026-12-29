> A **large language model (LLM)** is a machine learning model that generates text by repeatedly estimating which token is likely to come next. A **token** is a word, a part of a word or a single character.

To many applications, a language model is a service on the other side of a network. You send it text, and it responds with text. You don't have to know how it was trained to build something useful on it, in the same way that you can use a database without having written one.

It does behave unlike the other services you call. It keeps nothing between two requests, the length of the text decides what a request costs, and a response can be well written and wrong. An application has to be designed around all three.

The examples are about an observatory whose members can reserve its telescope by the hour. Its website has an assistant, a chat box that sends what a member writes to a model and shows what comes back. In the code, `callModel` stands in for that request. The model behind it is made up, and its few responses are written in the example, so you can run everything without an account and get the same output every time.

## Each request starts from nothing

A request to a model contains a list of messages, and each message has a role. The **system** message holds your own instructions, and is often called the **system prompt**. The messages of the person using the application have the role **user**, and earlier responses have the role **assistant**. The names differ a little from one API to the next, and some take the instructions separately from the messages.

A member asks when the telescope opens, and then asks a follow-up question:

```ts
interface Message {
  role: 'system' | 'user' | 'assistant';
  text: string;
}

/** Made up. Like a real model, it only knows what is in the messages. */
async function callModel(messages: Message[]): Promise<string> {
  const questions = messages.filter(({ role }) => role === 'user').map(({ text }) => text);
  if (!questions.join(' ').includes('telescope')) return 'Do you mean the telescope or the shop?';
  return questions.at(-1)?.includes('Sunday')
    ? 'On Sundays, the telescope opens at 9 PM.'
    : 'The telescope opens at 8 PM.';
}

const instructions: Message = {
  role: 'system',
  text: 'The telescope opens at 8 PM, and at 9 PM on Sundays. The shop opens at noon.',
};
const question: Message = { role: 'user', text: 'When does the telescope open?' };
const response: Message = {
  role: 'assistant',
  text: await callModel([instructions, question]),
};
const followUp: Message = { role: 'user', text: 'And on Sundays?' };

console.log('First question:', response.text);
console.log('Only the follow-up:', await callModel([instructions, followUp]));
console.log(
  'The whole conversation:',
  await callModel([instructions, question, response, followUp]),
);
```

```output
First question: The telescope opens at 8 PM.
Only the follow-up: Do you mean the telescope or the shop?
The whole conversation: On Sundays, the telescope opens at 9 PM.
```

The second request has only the follow-up in it, and nothing there says what the member was asking about. A model doesn't remember the request before, so the conversation exists only because the application keeps it and sends all of it again with every question. Some APIs offer to store the conversation for you. That makes your requests smaller, but the model still has to process every earlier message, and those tokens still count as input.

This is also why long conversations get expensive. Assume that every question has 50 tokens and every response has 150. The tenth request then contains nine earlier questions and responses as well as the new question, which makes 1,850 tokens of input. All ten requests together have 9,500. After a hundred questions the total is 995,000, about a hundred times as much for a conversation that's ten times as long. Many providers charge less for input that they have processed shortly before, which is called **prompt caching**, but the total still grows this way.

## The context window

The **context window** is the largest number of tokens that a model can work with in one request. The instructions, the whole conversation and the response all have to fit in it. As a rule of thumb, a token of English text is about four characters. For an exact count, use the tokenizer or the counting endpoint of the model's provider, because models divide text in different ways.

If the input is too long, many APIs reject the request. If it only just fits, there may be no room left for a complete response. An application with long conversations therefore needs a rule for what to leave out, and the obvious one is to keep the newest messages:

```ts
const estimateTokens = (text: string) => Math.ceil(text.length / 4);

function newestThatFit(messages: string[], limit: number): string[] {
  const kept: string[] = [];
  let tokens = 0;
  for (const message of messages.toReversed()) {
    tokens += estimateTokens(message);
    if (tokens > limit) break;
    kept.unshift(message);
  }
  return kept;
}

const conversation = [
  'I use a wheelchair. Can I get to the telescope?',
  'Yes, there is an elevator to the dome.',
  'Which nights are free this week?',
  'Tuesday and Thursday.',
  'Thursday, then. What should I plan for?',
];
console.log(newestThatFit(conversation, 30));
```

```output
[
  'Which nights are free this week?',
  'Tuesday and Thursday.',
  'Thursday, then. What should I plan for?'
]
```

The model gets a conversation that looks complete, and nothing tells it that a message is missing. It may well suggest arriving early for the climb up to the dome. The member sees an assistant that has forgotten the most important thing they said, and no error appears in any log.

What to do about it depends on what the conversation is for:

- **Summarize.** Ask the model to shorten the older messages, and send the summary in their place. A detail that the summary leaves out is still lost.
- **Keep the facts that matter somewhere else.** If the application saves that a member needs the elevator, it can send that with every request, however long the conversation gets.
- **Search for what's needed.** When the source is a manual or years of messages, find the few passages that belong to the question and send only those. This is called **retrieval-augmented generation (RAG)**.

Remember that everything in a request leaves your application, and often goes to another company. Send only what the task needs, and ask for consent before you save or send something as personal as the wheelchair. Find out how long the provider keeps your requests, and whether it trains models on them.

A model with a larger context window moves the limit, but you still pay for everything you send. Models also tend to get less accurate as the input grows, so a short request with the right facts often works better than a long one with everything.

## Well written and wrong

A model produces text that's likely, and a likely sentence isn't always a true one. When a model states something false or made up as if it were a fact, that's called a **hallucination**. You can't recognize one by its style, because it was generated in the same way as every correct sentence around it.

The first defense is to send the facts along with the question. In the first example, the opening hours were in the instructions, so the model had something to go by. Without them, a real model might have made up an hour that sounds right for a telescope. Connecting a response to a source that can be checked, such as your own opening hours, is called **grounding**. It makes mistakes less frequent, and it doesn't rule them out.

The second is to let ordinary code check whatever it can. When a member writes "Thursday, around ten would be great", the application asks the model for the hour as a number from 0 to 23. The response is still only text, so the application checks it before it does anything else:

```ts
/** Members can use the telescope from 8 PM until midnight. */
const hours = [20, 21, 22, 23];

function readHour(response: string): number | undefined {
  const hour = Number(response);
  return hours.includes(hour) ? hour : undefined;
}

for (const response of ['22', '10', 'Ten sounds lovely!']) {
  console.log(`Response: ${response}`);
  console.log(`Hour: ${readHour(response) ?? 'ask the member again'}`);
}
```

```output
Response: 22
Hour: 22
Response: 10
Hour: ask the member again
Response: Ten sounds lovely!
Hour: ask the member again
```

Many APIs can force a response to match a JSON schema, which is called **structured output**. A schema that asks for a number would have prevented the third response, but not the second, because 10 is a number too. A schema that lists the four allowed hours, with the keyword `enum`, prevents both. Your code still has to check what it gets, because the model can refuse, and a response can be cut off before it's complete. And neither a schema nor a check can tell that the member said ten and the model responded with 21. For that, show the member what the application understood, and let them confirm it before you save anything.

## When the call itself goes wrong

Even when the text is fine, there's a request behind it that needs the same care as any other call over a network, and a little more:

| What happens                                           | What to do                                                                                               |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| The response takes many seconds                        | Show the text while it's being generated, which is called **streaming**                                  |
| The service is overloaded, or you reach its rate limit | [Retry with a growing delay](/lessons/system-retries), and give up in time                               |
| The response stops in the middle of a sentence         | Read the stop reason or finish reason that comes with it. It may have reached the limit on output tokens |
| The same request gets a different response             | Never compare a model's text with an exact sentence in a test                                            |

The third one is easy to miss, because the HTTP status is a normal 200. A response that was cut off has to be treated as incomplete, above all when your code is going to parse it.

The last one comes from how models work. By default, they choose among several likely tokens instead of always taking the most likely one. Many APIs have a setting for this, called **temperature**. A low temperature makes the responses more alike, but it doesn't promise the same one every time, and some models don't accept the setting at all. In your own tests, [replace the model with a fake](/lessons/testing-fakes) and check what your code does with a good response, a wrong one and none at all. How good the real model's responses are is a separate question. You answer it by running many typical requests and measuring how often the result is acceptable, which is called an **evaluation**, or eval.

**Try it:** in the second example, find the smallest limit that keeps the message about the wheelchair. Then change `newestThatFit` so that the first message always stays, whatever the limit is.

## Explain it

Answer out loud before you open the points: **a chat assistant forgets what somebody said at the start of a long conversation. Why does that happen, and what can you do about it?**

<details>
<summary>What a good answer covers</summary>

- A model keeps nothing between two requests. The application sends the conversation again each time.
- The context window limits how many tokens fit in one request, including the response.
- When the conversation gets too long, something is left out, often the oldest messages. Neither the model nor the user is told.
- You can summarize the older messages, save the important facts and send them every time, or search for the messages that belong to the question.
- A larger context window helps up to a point. Every request costs more, and models tend to get less accurate with long input.

</details>
