import type { Conversations } from './conversations.ts';
import type { Log } from './log.ts';
import type { ModelSettings } from './modelSettings.ts';
import type { Provider } from './provider.ts';

export interface AssistantDeps {
  provider: Provider;
  writeInstructions: (now: Date) => string;
  settings: ModelSettings;
  conversations: Conversations;
  log: Log;
  now: () => Date;
}

/** Responds to people in the chat on our website. */
export class Assistant {
  private readonly deps: AssistantDeps;

  constructor(deps: AssistantDeps) {
    this.deps = deps;
  }

  async respond(conversation: string, question: string): Promise<string> {
    const { provider, writeInstructions, settings, conversations, log, now } = this.deps;
    conversations.add(conversation, { role: 'user', content: question });

    const { text, usage } = await provider.respond({
      ...settings,
      instructions: writeInstructions(now()),
      messages: conversations.messagesOf(conversation).slice(-3),
    });

    conversations.add(conversation, { role: 'assistant', content: text });
    conversations.addUsage(conversation, now(), usage);
    log.info('response sent', {
      conversation,
      input: usage.inputTokens,
      cached: usage.cachedTokens,
      output: usage.outputTokens,
    });
    return text;
  }
}
