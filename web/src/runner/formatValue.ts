import type { Piece } from './project.ts';

/** The width Node breaks a printed object at. */
const lineWidth = 72;
/** An object inside this many others is still printed. Deeper ones are only named. */
export const deepestLevel = 2;

/**
 * Prints a value the way Node's console does, for the kinds of value that turn up in practice:
 * primitives, arrays, plain objects, class instances, Map, Set, Date, errors and functions.
 */
export function formatValue(value: unknown): string {
  return textOf(format(value, { level: 0, parents: [] }));
}

/**
 * Where a value differs from another one: in the value itself, in the whole field or item that
 * holds it, or somewhere in its own fields or items.
 */
export type Difference = 'value' | 'entry' | ReadonlyMap<PropertyKey, Difference>;

/** Prints a value like `formatValue`, with the parts that differ marked. */
export function formatWithMarks(value: unknown, difference: Difference): Piece[] {
  return joined(withoutMarkedIndents(format(value, { level: 0, parents: [], difference })));
}

/** One console line: strings as they are, everything else formatted. */
export function formatLogLine(values: readonly unknown[]): string {
  return values.map((value) => (typeof value === 'string' ? value : formatValue(value))).join(' ');
}

interface Place {
  level: number;
  parents: readonly object[];
  difference?: Difference | undefined;
}

const plain = (text: string): Piece[] => [{ text, differs: false }];
const mark = (pieces: readonly Piece[]): Piece[] => [{ text: textOf(pieces), differs: true }];
const textOf = (pieces: readonly Piece[]) => pieces.map(({ text }) => text).join('');

function format(value: unknown, { difference, ...place }: Place): Piece[] {
  const isPrintedInside = isContainer(value) && !place.parents.includes(value);
  // Differences between fields can only be marked where the fields are printed.
  const canMarkInside = isPrintedInside && !(value instanceof Map || value instanceof Set);
  if (difference && (typeof difference === 'string' || !canMarkInside)) {
    return mark(format(value, place));
  }
  if (isPrintedInside) {
    return formatContainer(value, { ...place, difference });
  }
  return plain(formatLeaf(value, place));
}

function isContainer(value: unknown): value is object {
  if (typeof value !== 'object' || value === null) return false;
  return ![Date, RegExp, Error, Promise].some((kind) => value instanceof kind);
}

function formatLeaf(value: unknown, { level }: Place): string {
  if (typeof value === 'string') return quote(value);
  if (typeof value === 'bigint') return `${value}n`;
  if (Object.is(value, -0)) return '-0';
  if (typeof value === 'function') return formatFunction(value);
  if (value instanceof Date) return Number.isNaN(+value) ? 'Invalid Date' : value.toISOString();
  if (value instanceof RegExp) return String(value);
  if (value instanceof Error)
    return level === 0 ? `${value.name}: ${value.message}` : `[${value.name}: ${value.message}]`;
  if (value instanceof Promise) return 'Promise {}';
  return typeof value === 'object' && value !== null ? '[Circular *1]' : String(value);
}

function formatContainer(value: object, { level, parents, difference }: Place): Piece[] {
  const name = className(value);
  if (level > deepestLevel) return plain(`[${name ?? 'Object: null prototype'}]`);

  const differenceAt = (key: PropertyKey) =>
    typeof difference === 'object' ? difference.get(key) : undefined;
  const inner = (child: unknown, key?: PropertyKey) =>
    format(child, {
      level: level + 1,
      parents: [...parents, value],
      difference: key === undefined ? undefined : differenceAt(key),
    });
  if (Array.isArray(value)) {
    const items = Array.from(value, inner);
    return wrap(name === 'Array' ? '' : `${name}(${value.length}) `, '[', items, ']', level);
  }
  if (value instanceof Map) {
    const entries = [...value].map(([key, item]) => [
      ...inner(key),
      ...plain(' => '),
      ...inner(item),
    ]);
    return wrap(`${name}(${value.size}) `, '{', entries, '}', level);
  }
  if (value instanceof Set) {
    const members = [...value].map((member) => inner(member));
    return wrap(`${name}(${value.size}) `, '{', members, '}', level);
  }
  const fields = Object.entries(value).map(([key, item]) => {
    const field = [...plain(`${formatKey(key)}: `), ...inner(item, key)];
    return differenceAt(key) === 'entry' ? mark(field) : field;
  });
  const prefix = name === 'Object' ? '' : `${name ?? '[Object: null prototype]'} `;
  return wrap(prefix, '{', fields, '}', level);
}

function wrap(
  prefix: string,
  open: string,
  items: readonly Piece[][],
  close: string,
  level: number,
): Piece[] {
  if (items.length === 0) return plain(`${prefix}${open}${close}`);
  const between = (start: string, separator: string, end: string) => [
    ...plain(`${prefix}${open}${start}`),
    ...items.flatMap((item, index) => (index === 0 ? item : [...plain(separator), ...item])),
    ...plain(`${end}${close}`),
  ];
  const oneLine = between(' ', ', ', ' ');
  const text = textOf(oneLine);
  if (text.length + level * 2 <= lineWidth && !text.includes('\n')) return oneLine;
  const indent = '  '.repeat(level + 1);
  return between(`\n${indent}`, `,\n${indent}`, `\n${indent.slice(2)}`);
}

/** A mark over several lines covers what's on them, and not the space in front. */
function withoutMarkedIndents(pieces: readonly Piece[]): Piece[] {
  return pieces.flatMap((piece) =>
    piece.differs
      ? piece.text
          .split(/(\n *)/)
          .filter((text) => text !== '')
          .map((text) => ({ text, differs: !text.startsWith('\n') }))
      : [piece],
  );
}

/** Neighbours that are both marked, or both not, become one piece. */
function joined(pieces: readonly Piece[]): Piece[] {
  const result: Piece[] = [];
  for (const piece of pieces) {
    const last = result.at(-1);
    if (last?.differs === piece.differs) last.text += piece.text;
    else result.push({ ...piece });
  }
  return result;
}

function className(value: object): string | null {
  const prototype: unknown = Object.getPrototypeOf(value);
  if (prototype === null || typeof prototype !== 'object') return null;
  return (prototype.constructor as { name?: string } | undefined)?.name ?? 'Object';
}

function formatFunction(value: object): string {
  const { name } = value as { name: string };
  const kind = /^class\b/.test(Function.prototype.toString.call(value))
    ? 'class'
    : value.constructor.name;
  if (kind === 'class') return `[class ${name || '(anonymous)'}]`;
  return name ? `[${kind}: ${name}]` : `[${kind} (anonymous)]`;
}

function formatKey(key: string): string {
  return /^[A-Za-z_]\w*$/.test(key) ? key : quote(key);
}

function quote(text: string): string {
  const escaped = text.replaceAll('\\', '\\\\').replaceAll('\n', '\\n').replaceAll('\t', '\\t');
  if (!escaped.includes("'")) return `'${escaped}'`;
  if (!escaped.includes('"')) return `"${escaped}"`;
  return escaped.includes('`') ? `'${escaped.replaceAll("'", "\\'")}'` : `\`${escaped}\``;
}
