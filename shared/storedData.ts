/**
 * Everything the database keeps about a player. The privacy page shows this list, and a test
 * fails when the database has a column that isn't on it.
 */
export const storedData = [
  {
    what: 'Your GitHub user id',
    why: 'To know it’s you when you come back, even if you change your username.',
    columns: [
      'players.github_id',
      'sessions.github_id',
      'resets.github_id',
      'best_scores.github_id',
      'opened_galaxies.github_id',
      'solved_problems.github_id',
    ],
  },
  {
    what: 'Your GitHub username',
    why: 'To show who is signed in.',
    columns: ['players.username'],
  },
  {
    what: 'Your best score for each Level and incident, the galaxies you’ve opened and the problems you’ve solved',
    why: 'This is the progress you signed in to save.',
    columns: [
      'best_scores.level_id',
      'best_scores.score',
      'opened_galaxies.galaxy_id',
      'solved_problems.problem_id',
    ],
  },
  {
    what: 'A random id for each time you’ve reset your progress',
    why: 'So a device that missed a reset doesn’t bring your old scores back.',
    columns: ['players.last_reset_id', 'resets.reset_id'],
  },
  {
    what: 'When you first signed in, and roughly when you last played',
    why: 'To delete accounts nobody uses any more, and to tell a new account from one you deleted.',
    columns: ['players.signed_up_at', 'players.last_played_at'],
  },
  {
    what: 'A scrambled copy of the key in your sign-in cookie, and when it expires',
    why: 'To keep you signed in, and to sign you out. The copy can’t be used to sign in.',
    columns: ['sessions.token_hash', 'sessions.expires_at'],
  },
] as const;
