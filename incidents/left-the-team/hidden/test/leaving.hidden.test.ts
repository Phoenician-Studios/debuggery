import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openTestStudio } from '../support/testStudio.ts';

const libraryFolders = ['library-home', 'library-drawings', 'library-costs'];

/** Devi is on the library team, has opened all of its folders, and then leaves it. */
function removeDevi() {
  const { files, teams, shares } = openTestStudio().startServer();
  teams.create('library');
  teams.addFolder('library', 'library-drawings');
  teams.addFolder('library', 'library-costs');
  for (const person of ['Halina', 'Devi']) teams.addMember('library', person);
  shares.add('site-photos', 'Devi', 'Halina');
  const session = files.signIn('Devi');
  for (const folder of libraryFolders) assert.equal(files.openFolder(session, folder), 'opened');
  teams.removeMember('library', 'Devi');
  return { files, session };
}

test('somebody who leaves a team can no longer open any of its folders', () => {
  const { files, session } = removeDevi();
  for (const folder of libraryFolders) {
    assert.notEqual(files.openFolder(session, folder), 'opened', folder);
  }
});

test("signing in again doesn't bring the access back", () => {
  const { files } = removeDevi();
  const session = files.signIn('Devi');
  for (const folder of libraryFolders) {
    assert.equal(files.openFolder(session, folder), 'refused', folder);
  }
});

test('a folder shared with somebody who left the team stays shared', () => {
  const { files } = removeDevi();
  assert.equal(files.openFolder(files.signIn('Devi'), 'site-photos'), 'opened');
});

test('everyone else on the team keeps their access', () => {
  const { files } = removeDevi();
  const halina = files.signIn('Halina');
  for (const folder of libraryFolders) assert.equal(files.openFolder(halina, folder), 'opened');
});
