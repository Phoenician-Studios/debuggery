export async function withTimeLimit<Value>(
  work: (signal: AbortSignal) => Promise<Value>,
  limitMs: number,
): Promise<Value> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeUp = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      reject(new Error(`Gave up after ${limitMs} ms`));
      controller.abort();
    }, limitMs);
  });

  try {
    return await Promise.race([work(controller.signal), timeUp]);
  } finally {
    clearTimeout(timer);
  }
}
