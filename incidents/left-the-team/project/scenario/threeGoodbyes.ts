import { openTestStudio } from '../support/testStudio.ts';

/** Three people leave a team, months apart. Only the last one can still open files that evening. */
export function runThreeGoodbyes() {
  const studio = openTestStudio('2026-09-14T09:00:00Z');
  const { moveTo, startServer } = studio;
  const fiveMinutes = { rememberMs: 5 * 60_000 };

  // September: a team has one folder, and answers are remembered for five minutes.
  let { files, teams } = startServer(fiveMinutes);
  teams.create('bridge');
  teams.addMember('bridge', 'Karim');
  moveTo('2026-09-14T16:52:10Z');
  const karim = files.signIn('Karim');
  files.openFolder(karim, 'bridge-home');
  moveTo('2026-09-14T16:55:00Z');
  teams.removeMember('bridge', 'Karim');
  moveTo('2026-09-14T16:56:30Z');
  files.openFolder(karim, 'bridge-home');

  // October: teams can have several folders now.
  moveTo('2026-10-19T08:30:00Z');
  ({ files, teams } = startServer(fiveMinutes));
  teams.create('library');
  teams.addFolder('library', 'library-drawings');
  teams.addFolder('library', 'library-costs');
  for (const person of ['Halina', 'Petra', 'Devi']) teams.addMember('library', person);
  moveTo('2026-10-19T16:58:20Z');
  const petra = files.signIn('Petra');
  files.openFolder(petra, 'library-drawings');
  moveTo('2026-10-19T17:00:00Z');
  teams.removeMember('library', 'Petra');
  moveTo('2026-10-19T17:01:15Z');
  files.openFolder(petra, 'library-drawings');
  moveTo('2026-10-19T17:06:40Z');
  files.openFolder(petra, 'library-drawings');

  // November: answers are remembered for twelve hours.
  moveTo('2026-11-16T08:50:00Z');
  const november = startServer();
  ({ files, teams } = november);
  november.shares.add('site-photos', 'Devi', 'Halina');
  moveTo('2026-11-16T09:02:35Z');
  const devi = files.signIn('Devi');
  moveTo('2026-11-16T16:40:12Z');
  files.openFolder(devi, 'library-home');
  moveTo('2026-11-16T16:42:05Z');
  files.openFolder(devi, 'library-drawings');
  moveTo('2026-11-16T16:50:48Z');
  files.openFolder(devi, 'library-costs');
  moveTo('2026-11-16T17:05:00Z');
  teams.removeMember('library', 'Devi');
  moveTo('2026-11-16T17:20:31Z');
  files.openFolder(devi, 'library-home');
  moveTo('2026-11-16T18:40:09Z');
  files.openFolder(devi, 'library-drawings');
  moveTo('2026-11-16T21:12:54Z');
  files.openFolder(devi, 'library-costs');
  moveTo('2026-11-16T21:20:16Z');
  files.openFolder(devi, 'site-photos');
  moveTo('2026-11-17T07:50:22Z');
  files.openFolder(devi, 'library-drawings');
  moveTo('2026-11-17T08:01:00Z');
  files.openFolder(files.signIn('Halina'), 'library-drawings');
  return studio;
}
