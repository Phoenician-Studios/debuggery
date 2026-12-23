export interface Contact {
  name: string;
  email: string;
}

export function withoutDuplicates(contacts: readonly Contact[]): Contact[] {
  const byEmail = new Map(
    contacts.map((contact) => [contact.email.trim().toLowerCase(), contact] as const),
  );
  return [...byEmail.values()];
}
