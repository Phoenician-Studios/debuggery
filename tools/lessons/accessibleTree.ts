/** A part of a page as Chromium passes it on to a screen reader. */
export interface AccessibleNode {
  nodeId: string;
  ignored: boolean;
  childIds?: string[];
  role?: { value?: unknown };
  name?: { value?: unknown };
  properties?: { name: string; value: { value?: unknown } }[];
}

/** Roles that say nothing about what an element is for. */
const silentRoles = ['RootWebArea', 'generic', 'none', 'LabelText', 'InlineTextBox'];
/** Screen readers take these as one thing, so what's inside them only counts as their name. */
const wholeRoles = ['button', 'checkbox', 'image', 'radio', 'tab'];
const roleNames: Partial<Record<string, string>> = { StaticText: 'text' };
const states: Partial<Record<string, string>> = {
  'checked=true': 'checked',
  'disabled=true': 'disabled',
  'expanded=true': 'expanded',
  'expanded=false': 'collapsed',
};

/** What a screen reader gets, one line for each part of the page, such as `button "Save"`. */
export function describeTree(nodes: readonly AccessibleNode[]): string[] {
  const byId = new Map(nodes.map((node) => [node.nodeId, node]));

  const linesFor = (node: AccessibleNode, nameAround?: string): string[] => {
    const role = String(node.role?.value ?? '');
    const name = String(node.name?.value ?? '').trim();
    const isSilent = node.ignored || silentRoles.includes(role) || (role === 'form' && name === '');
    // A link and the words in it would otherwise both be there.
    const isRepeated = role === 'StaticText' && (name === '' || name === nameAround);
    const own = isSilent || isRepeated ? [] : [describe(node, role, name)];
    const childIds = wholeRoles.includes(role) ? [] : (node.childIds ?? []);
    const children = childIds.flatMap((id) => byId.get(id) ?? []);
    return [...own, ...children.flatMap((child) => linesFor(child, isSilent ? nameAround : name))];
  };

  const [root] = nodes;
  return root ? linesFor(root) : [];
}

function describe(node: AccessibleNode, role: string, name: string): string {
  const its = (node.properties ?? []).flatMap(
    (property) => states[`${property.name}=${String(property.value.value)}`] ?? [],
  );
  const named = name === '' ? 'without a name' : `"${name}"`;
  return [`${roleNames[role] ?? role} ${named}`, ...its].join(', ');
}
