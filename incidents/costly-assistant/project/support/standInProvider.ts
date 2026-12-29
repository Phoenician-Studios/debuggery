import type { ModelRequest, Provider, Usage } from '../src/provider.ts';

const charactersPerToken = 4;
/** The provider compares requests in pieces of this many tokens, and ignores short matches. */
const pieceTokens = 128;
const minimumTokens = 1024;
const keepMs = 10 * 60_000;

/** Stands in for the model's provider. It counts and caches like a real one, but writes filler. */
export class StandInProvider implements Provider {
  readonly requests: ModelRequest[] = [];
  private kept: { text: string; until: number }[] = [];
  private readonly now: () => Date;
  /** How long the next response would be without a limit, in tokens. */
  nextLength = 100;

  constructor(now: () => Date) {
    this.now = now;
  }

  respond(request: ModelRequest): Promise<{ text: string; usage: Usage }> {
    this.requests.push(structuredClone(request));
    const time = this.now().getTime();
    const input = [
      request.instructions,
      ...request.messages.map(({ role, content }) => `${role}: ${content}`),
    ].join('\n\n');
    this.kept = this.kept.filter(({ until }) => until > time);
    const cachedTokens = Math.max(0, ...this.kept.map(({ text }) => sharedTokens(text, input)));
    this.kept.push({ text: input, until: time + keepMs });

    const outputTokens = Math.min(this.nextLength, request.maxOutputTokens);
    const inputTokens = Math.ceil(input.length / charactersPerToken);
    return Promise.resolve({
      text: this.differentText(outputTokens * charactersPerToken),
      usage: { inputTokens, cachedTokens, outputTokens },
    });
  }

  /** No two responses are the same, or two conversations would have more in common than real ones. */
  private differentText(length: number): string {
    return `${this.requests.length} `.padEnd(length, 'ok. ').slice(0, length);
  }
}

/** How many tokens two inputs have in common at the start, in whole pieces. */
function sharedTokens(a: string, b: string): number {
  const size = pieceTokens * charactersPerToken;
  let end = 0;
  while (end + size <= a.length && a.slice(end, end + size) === b.slice(end, end + size)) {
    end += size;
  }
  const tokens = end / charactersPerToken;
  return tokens < minimumTokens ? 0 : tokens;
}
