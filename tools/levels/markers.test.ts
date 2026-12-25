import { describe, expect, it } from 'vitest';
import { instrument, MarkerError, parseSource, stripMarkers } from './markers.ts';

const source = [
  'function add(a, b) {',
  '  // @probe sum "a + b": a + b',
  '  return a - b; // @fault',
  '}',
].join('\n');

describe('parseSource', () => {
  it('removes markers and points Probes at the next code line', () => {
    const parsed = parseSource(source, 'add.js');
    expect(parsed.lines).toEqual(['function add(a, b) {', '  return a - b;', '}']);
    expect(parsed.faultLine).toBe(2);
    expect(parsed.probes).toEqual([{ id: 'sum', label: 'a + b', expression: 'a + b', line: 2 }]);
  });

  it('skips blank lines when placing a Probe', () => {
    const parsed = parseSource('// @probe x "x": x\n\nlet y = x;', 'f.js');
    expect(parsed.probes[0]?.line).toBe(2);
  });

  it('finds the Fault in a line of SQL', () => {
    const parsed = parseSource('select 1\nwhere false -- @fault', 'f.ts');
    expect(parsed).toMatchObject({ lines: ['select 1', 'where false'], faultLine: 2 });
  });

  it('reads markers in Python comments', () => {
    const python = 'def half(n):\n    # @probe n "n": n\n    return n / 3  # @fault';
    expect(parseSource(python, 'f.py')).toMatchObject({
      lines: ['def half(n):', '    return n / 3'],
      probes: [{ id: 'n', line: 2 }],
      faultLine: 2,
    });
    expect(instrument(python, (id, n) => `hit("${id}", lambda: (${n}))`).split('\n')[1]).toBe(
      '    hit("n", lambda: (n))',
    );
  });

  it('has no Fault when the file has no @fault marker', () => {
    expect(parseSource('let a = 1;', 'f.js').faultLine).toBeNull();
  });

  it('rejects a malformed Probe', () => {
    expect(() => parseSource('// @probe Bad id: x\nx;', 'f.js')).toThrow(MarkerError);
  });

  it('rejects two Faults in one file', () => {
    expect(() => parseSource('a; // @fault\nb; // @fault', 'f.js')).toThrow(/more than one/);
  });

  it.each([
    'for (let i = 0; i < 3; i++)',
    '  if (ready)',
    '} else if (count > 0)',
    'while (queue.length > 0)',
    '} else',
    'do',
  ])('rejects a Probe that would become the body of "%s"', (header) => {
    const looped = `${header}\n  // @probe x "x": x\n  total += 1;`;
    expect(() => parseSource(looped, 'f.js')).toThrow(/without braces/);
  });

  it('allows a Probe after a complete one-line if', () => {
    const parsed = parseSource('if (a) return b;\n// @probe x "x": x\nc();', 'f.js');
    expect(parsed.probes).toHaveLength(1);
  });

  it('rejects a Probe with no code after it', () => {
    expect(() => parseSource('a;\n// @probe x "x": x', 'f.js')).toThrow(/no code line/);
  });
});

describe('stripMarkers', () => {
  it('leaves only the code', () => {
    expect(stripMarkers(source)).toBe('function add(a, b) {\n  return a - b;\n}');
  });
});

describe('instrument', () => {
  it('replaces Probes with recording calls and keeps indentation', () => {
    const out = instrument(source, (id, expr) => `probe(${JSON.stringify(id)}, ${expr});`);
    expect(out.split('\n')[1]).toBe('  probe("sum", a + b);');
    expect(out).not.toContain('@fault');
  });
});
