export async function withTimeLimit<Value>(
  work: (signal: AbortSignal) => Promise<Value>,
  limitMs: number,
): Promise<Value> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeUp = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => reject(new Error(`Gave up after ${limitMs} ms`)), limitMs);
  });
  try {
    return await Promise.race([work(new AbortController().signal), timeUp]);
  } finally {
    clearTimeout(timer);
  }
}
