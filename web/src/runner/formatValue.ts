/** The width Node breaks a printed object at. */
const lineWidth = 72;
const deepestLevel = 2;

/**
 * Prints a value the way Node's console does, for the kinds of value that turn up in practice:
 * primitives, arrays, plain objects, class instances, Map, Set, Date, errors and functions.
 */
export function formatValue(value: unknown): string {
  return format(value, 0, []);
}

/** One console line: strings as they are, everything else formatted. */
export function formatLogLine(values: readonly unknown[]): string {
  return values.map((value) => (typeof value === 'string' ? value : formatValue(value))).join(' ');
}

function format(value: unknown, level: number, parents: readonly object[]): string {
  if (typeof value === 'string') return quote(value);
  if (typeof value === 'bigint') return `${value}n`;
  if (Object.is(value, -0)) return '-0';
  if (typeof value === 'function') return formatFunction(value);
  if (typeof value !== 'object' || value === null) return String(value);
  if (parents.includes(value)) return '[Circular *1]';
  if (value instanceof Date) return Number.isNaN(+value) ? 'Invalid Date' : value.toISOString();
  if (value instanceof RegExp) return String(value);
  if (value instanceof Error)
    return level === 0 ? `${value.name}: ${value.message}` : `[${value.name}: ${value.message}]`;
  if (value instanceof Promise) return 'Promise {}';
  return formatContainer(value, level, parents);
}

function formatContainer(value: object, level: number, parents: readonly object[]): string {
  const name = className(value);
  if (level > deepestLevel) return `[${name ?? 'Object: null prototype'}]`;

  const inner = (child: unknown) => format(child, level + 1, [...parents, value]);
  if (Array.isArray(value)) {
    const items = Array.from(value, inner);
    return wrap(name === 'Array' ? '' : `${name}(${value.length}) `, '[', items, ']', level);
  }
  if (value instanceof Map) {
    const entries = [...value].map(([key, item]) => `${inner(key)} => ${inner(item)}`);
    return wrap(`${name}(${value.size}) `, '{', entries, '}', level);
  }
  if (value instanceof Set) {
    return wrap(`${name}(${value.size}) `, '{', [...value].map(inner), '}', level);
  }
  const fields = Object.entries(value).map(([key, item]) => `${formatKey(key)}: ${inner(item)}`);
  const prefix = name === 'Object' ? '' : `${name ?? '[Object: null prototype]'} `;
  return wrap(prefix, '{', fields, '}', level);
}

function wrap(prefix: string, open: string, items: string[], close: string, level: number): string {
  if (items.length === 0) return `${prefix}${open}${close}`;
  const oneLine = `${prefix}${open} ${items.join(', ')} ${close}`;
  if (oneLine.length + level * 2 <= lineWidth && !oneLine.includes('\n')) return oneLine;
  const indent = '  '.repeat(level + 1);
  return `${prefix}${open}\n${indent}${items.join(`,\n${indent}`)}\n${indent.slice(2)}${close}`;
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
