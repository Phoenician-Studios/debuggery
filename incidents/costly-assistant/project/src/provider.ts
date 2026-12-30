export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export interface ModelRequest {
  model: string;
  instructions: string;
  /** The conversation so far, with the newest question last. */
  messages: Message[];
  maxOutputTokens: number;
}

/** A token is a piece of text, on average about four characters of English. Each one costs money. */
export interface Usage {
  inputTokens: number;
  /**
   * How many of the input tokens repeat the start of a request from the last ten minutes, word for
   * word. They cost a tenth. The provider counts them in steps of 128, from 1,024 on.
   */
  cachedTokens: number;
  outputTokens: number;
}

/** The company that runs the model for us. */
export interface Provider {
  respond(request: ModelRequest): Promise<{ text: string; usage: Usage }>;
}
