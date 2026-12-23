import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openTestStudio } from '../support/testStudio.ts';

test('somebody who leaves a team can no longer open its folder', () => {
  const { files, teams } = openTestStudio().startServer();
  teams.create('bridge');
  teams.addMember('bridge', 'Karim');
  const karim = files.signIn('Karim');
  assert.equal(files.openFolder(karim, 'bridge-home'), 'opened');
  teams.removeMember('bridge', 'Karim');
  assert.notEqual(files.openFolder(karim, 'bridge-home'), 'opened');
});

test('somebody who joins a team can open all of its folders right away', () => {
  const { files, teams } = openTestStudio().startServer();
  teams.create('library');
  teams.addFolder('library', 'library-drawings');
  const ada = files.signIn('Ada');
  assert.equal(files.openFolder(ada, 'library-drawings'), 'refused');
  teams.addMember('library', 'Ada');
  assert.equal(files.openFolder(ada, 'library-home'), 'opened');
  assert.equal(files.openFolder(ada, 'library-drawings'), 'opened');
});

test('a folder can be shared with somebody outside the team', () => {
  const { files, shares } = openTestStudio().startServer();
  const ada = files.signIn('Ada');
  assert.equal(files.openFolder(ada, 'site-photos'), 'refused');
  shares.add('site-photos', 'Ada', 'Halina');
  assert.equal(files.openFolder(ada, 'site-photos'), 'opened');
});
