import type { z } from 'zod/mini';
import { refusal } from './handledError.ts';

/** Far more than every Level and Problem would take, which is the most anyone sends. */
const maxBodyLength = 50_000;

/** The request's JSON, or a refusal when it's too large or has the wrong shape. */
export async function readBody<T>(request: Request, schema: z.ZodMiniType<T>): Promise<T> {
  const body = await request.text();
  if (body.length > maxBodyLength) throw refusal(413, 'too-large', 'The body was too large');

  const { success, data } = schema.safeParse(parseJson(body));
  if (!success) throw refusal(400, 'invalid-body', 'The body had the wrong shape');
  return data;
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}
