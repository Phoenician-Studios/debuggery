/** A reporter for Node's test runner: one line of JSON per test. See hiddenTests.ts. */
export default async function* report(events) {
  for await (const { type, data } of events) {
    if (type !== 'test:pass' && type !== 'test:fail') continue;
    yield `${JSON.stringify({ name: data.name, passed: type === 'test:pass', file: data.file ?? '' })}\n`;
  }
}
