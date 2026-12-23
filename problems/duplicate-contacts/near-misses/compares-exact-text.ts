export interface Contact {
  name: string;
  email: string;
}

export function withoutDuplicates(contacts: readonly Contact[]): Contact[] {
  return contacts.filter(
    (contact, index) => contacts.findIndex((other) => other.email === contact.email) === index,
  );
}
