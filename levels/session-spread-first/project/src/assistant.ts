import { tools, type Unit } from './tools.ts';

/** Who is signed in on the website. */
export interface Session {
  customerId: string;
}

/** What the model asks for. It writes both the name and the input. */
export interface ToolCall {
  name: string;
  input: Record<string, unknown>;
}

export interface Message {
  role: 'user' | 'assistant' | 'tool';
  content: string | ToolCall;
}

/** Sends a request to a language model. It responds with text, or asks for a tool. */
export type CallModel = (request: {
  instructions: string;
  messages: Message[];
  tools: typeof tools;
}) => Promise<string | ToolCall>;

const instructions =
  'You help the customers of a self-storage company with their units. ' +
  'Never give out anything about another customer.';

export async function respondTo(
  question: string,
  session: Session,
  units: Unit[],
  callModel: CallModel,
): Promise<string> {
  const messages: Message[] = [{ role: 'user', content: question }];
  for (let iteration = 1; iteration <= 5; iteration += 1) {
    const response = await callModel({ instructions, messages, tools });
    if (typeof response === 'string') return response;
    const result = runTool(response, session, units);
    messages.push({ role: 'assistant', content: response }, { role: 'tool', content: result });
  }
  return "Sorry, I couldn't find that out. Please call the front desk.";
}

function runTool(call: ToolCall, session: Session, units: Unit[]): string {
  const tool = tools.find(({ name }) => name === call.name);
  if (!tool) return `There is no tool called ${call.name}.`;

  // Customers rarely mention their number, so add the one from the session.
  // @probe sent "what the model sent": call
  const input = { customerId: session.customerId, ...call.input }; // @fault
  // @probe customers "who is signed in, and whose units the tool gets": { signedIn: session.customerId, tool: input.customerId }
  return tool.run(input, units);
}
