// The privacy page covers all of these, and a test fails when the database has a column that isn't on
// one of the lists.

/** Everything the database keeps about a player. */
export const storedData = [
  {
    what: 'The id of your GitHub or Google account',
    why: 'To know it’s you when you come back, even if you change your name there.',
    columns: [
      'players.github_id',
      'players.google_id',
      'sessions.github_id',
      'resets.github_id',
      'best_scores.github_id',
      'opened_galaxies.github_id',
      'solved_problems.github_id',
      'activity.github_id',
      'refusals.github_id',
    ],
  },
  {
    what: 'Your GitHub username, or your first name from Google',
    why: 'To show who is signed in.',
    columns: ['players.username'],
  },
  {
    what: 'The name and avatar you choose, if you do',
    why: 'To show those instead. The avatar is one of our own pictures, never a photo of you.',
    columns: ['players.chosen_name', 'players.avatar'],
  },
  {
    what: 'Your best score for each bug, incident and code review, the galaxies you’ve opened and the problems you’ve solved',
    why: 'This is the progress you signed in to save.',
    columns: [
      'best_scores.level_id',
      'best_scores.score',
      'opened_galaxies.galaxy_id',
      'solved_problems.problem_id',
    ],
  },
  {
    what: 'Which bugs, incidents, code reviews, problems and labs you start and solve, and when, for 90 days',
    why: 'To see how the site is used, and to act when somebody misuses it.',
    columns: ['activity.item', 'activity.event', 'activity.at'],
  },
  {
    what: 'How many of your requests we refused each day, and why, for 90 days',
    why: 'To notice when an account is used to attack the site. We refuse what’s too much, too large or not something our pages send.',
    columns: [
      'refusals.day',
      'refusals.reason',
      'refusals.count',
      // Whether an email has told us to look. That's about us, so the text leaves it out.
      'refusals.is_announced',
    ],
  },
  {
    what: 'If we’ve limited or blocked your account: which, since when, and who of us did it',
    why: 'To stop an account that’s used to misuse the site.',
    columns: ['players.standing', 'players.standing_since', 'players.standing_set_by'],
  },
  {
    what: 'If you delete an account that we’ve limited or blocked: the same, for a year, under a code made from the account’s id',
    why: 'So that deleting the account and signing in again doesn’t lift it. Nobody can read from the code whose account it was.',
    columns: [
      'kept_standings.account_key',
      'kept_standings.standing',
      'kept_standings.since',
      'kept_standings.set_by',
      'kept_standings.deleted_at',
    ],
  },
  {
    what: 'A random id for each time you’ve reset your progress',
    why: 'So a device that missed a reset doesn’t bring your old scores back.',
    columns: ['players.last_reset_id', 'resets.reset_id'],
  },
  {
    what: 'When you first signed in, and roughly when you last played',
    why: 'To delete accounts nobody uses anymore, to tell a new account from one you deleted, and to count sign-ups and accounts in use.',
    columns: ['players.signed_up_at', 'players.last_played_at'],
  },
  {
    what: 'A scrambled copy of the key in your sign-in cookie, and when it expires',
    why: 'To keep you signed in, and to sign you out. The copy can’t be used to sign in.',
    columns: ['sessions.token_hash', 'sessions.expires_at'],
  },
] as const;

/** What the database keeps when a visitor sends feedback. The privacy page says it in a sentence. */
export const feedbackColumns = [
  'feedback.id',
  'feedback.message',
  'feedback.kind',
  'feedback.page',
  'feedback.sent_at',
  'feedback.is_handled',
  // Whether we've been told about it. That's about us, so the page leaves it out.
  'feedback.is_announced',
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
