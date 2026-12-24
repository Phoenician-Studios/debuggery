// The privacy page covers all of these, and a test fails when the database has a column that isn't on
// one of the lists.

/** Everything the database keeps about a player. */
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

/** Everything the database keeps when a visitor sends feedback. */
export const storedFeedback = [
  {
    what: 'What you wrote, and whether it’s a problem, an idea or something else',
    why: 'To read it and act on it.',
    columns: ['feedback.message', 'feedback.kind'],
  },
  {
    what: 'The page you were on, unless you take it off',
    why: 'To find what you’re talking about.',
    columns: ['feedback.page'],
  },
  {
    what: 'A random id, and when you sent it',
    why: 'To tell messages apart, and to know when to delete them.',
    columns: ['feedback.id', 'feedback.sent_at'],
  },
] as const;

/**
 * The daily totals of what gets started and solved. None of it is about a person, so the privacy
 * page explains it in a sentence instead of a list.
 */
export const playCountColumns = [
  'play_counts.item',
  'play_counts.day',
  'play_counts.starts',
  'play_counts.solves',
] as const;

/**
 * The daily counts of crashes in our own code. None of it is about a person either. The privacy page
 * mentions them while `crashSwitch.ts` is on.
 */
export const crashColumns = [
  'crashes.day',
  'crashes.version',
  'crashes.place',
  'crashes.name',
  'crashes.message',
  'crashes.page',
  'crashes.count',
] as const;
