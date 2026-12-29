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
    what: 'A random id for each time you’ve reset your progress',
    why: 'So a device that missed a reset doesn’t bring your old scores back.',
    columns: ['players.last_reset_id', 'resets.reset_id'],
  },
  {
    what: 'When you first signed in, and roughly when you last played',
    why: 'To delete accounts nobody uses any more, to tell a new account from one you deleted, and to count sign-ups and accounts in use.',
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

/** What the database keeps when a player sends a support ticket. The privacy page has a part on it. */
export const supportTicketColumns = [
  'support_tickets.number',
  'support_tickets.email',
  'support_tickets.message',
  'support_tickets.page',
  'support_tickets.state',
  'support_tickets.sent_at',
  'support_tickets.last_message_at',
  'support_tickets.is_announced',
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
