/** The made-up GitHub ids that `pnpm test:browser` puts on the list of admins, one per project. */
const localAdmins: Readonly<Record<string, number>> = { phone: 900_000_001, desktop: 900_000_002 };

export const adminList = Object.values(localAdmins)
  .map((id) => `github:${id}`)
  .join(',');

export function localAdminId(project: string): number {
  const id = localAdmins[project];
  if (id === undefined) throw new Error(`The project ${project} has no admin.`);
  return id;
}
