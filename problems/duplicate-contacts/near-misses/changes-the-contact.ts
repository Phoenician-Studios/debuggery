export interface Contact {
  name: string;
  email: string;
}

export function withoutDuplicates(contacts: readonly Contact[]): Contact[] {
  const seen = new Set<string>();
  const result: Contact[] = [];
  for (const { name, email } of contacts) {
    const key = email.trim().toLowerCase();
    if (!seen.has(key)) result.push({ name, email: key });
    seen.add(key);
  }
  return result;
}
