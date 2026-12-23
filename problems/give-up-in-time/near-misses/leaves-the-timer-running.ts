export async function withTimeLimit<Value>(
  work: (signal: AbortSignal) => Promise<Value>,
  limitMs: number,
): Promise<Value> {
  const controller = new AbortController();
  const timeUp = new Promise<never>((_resolve, reject) => {
    setTimeout(() => {
      reject(new Error(`Gave up after ${limitMs} ms`));
      controller.abort();
    }, limitMs);
  });
  return Promise.race([work(controller.signal), timeUp]);
}
