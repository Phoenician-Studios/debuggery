# Decision records

Decisions that shape the product. Never edit an accepted record to change its meaning; write a new one that supersedes it.

| #                                                             | Decision                                                                         | Status                                           |
| ------------------------------------------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------ |
| [0001](0001-levels-run-in-ci-not-the-browser.md)              | Levels run in CI, not in the player's browser                                    | Accepted                                         |
| [0002](0002-quick-mode-and-workbench.md)                      | Every Level is playable in Quick mode and the Workbench                          | Accepted                                         |
| [0003](0003-levels-live-on-a-galaxy-map.md)                   | Levels live on a galaxy map                                                      | Accepted, lock replaced by 0026                  |
| [0004](0004-dev-site-and-a-production-branch.md)              | `main` goes to a dev site, and a `production` branch goes to players             | Accepted, `production` branch replaced by 0065   |
| [0005](0005-player-code-runs-in-the-browser.md)               | Code the player writes runs in their own browser                                 | Accepted                                         |
| [0006](0006-players-save-progress-with-github.md)             | Players can sign in with GitHub to save their progress                           | Accepted, with 0043, 0054, 0055, 0077 to 0080    |
| [0007](0007-other-languages-in-lessons-run-in-ci.md)          | Lessons in other languages show code that CI ran                                 | Accepted, Problems changed by 0068               |
| [0008](0008-three-sections-and-pages-that-load-alone.md)      | Three sections, and pages that load alone                                        | Accepted, menu replaced by 0018                  |
| [0009](0009-codebase-rounds-in-the-workbench.md)              | Codebase rounds live in the Workbench                                            | Proposed                                         |
| [0010](0010-one-page-per-structure-three-languages.md)        | One page per data structure, with the code in three languages                    | Accepted, addresses changed by 0047              |
| [0011](0011-cloudflare-counts-visits.md)                      | Cloudflare counts visits                                                         | Accepted                                         |
| [0012](0012-players-write-their-own-fix.md)                   | Players write their own fix on JavaScript and TypeScript Levels                  | Proposed                                         |
| [0013](0013-production-incidents.md)                          | Production incidents are recorded like Levels, and stay off the path to a Galaxy | Proposed                                         |
| [0014](0014-a-home-page-before-the-map.md)                    | A home page before the map                                                       | Accepted, returning players replaced by 0062     |
| [0015](0015-learn-shows-how-deep-each-part-goes.md)           | Learn shows how deep each part goes                                              | Accepted                                         |
| [0016](0016-blueprints-play-a-design-in-the-browser.md)       | Blueprints play a design in the player's browser                                 | Proposed                                         |
| [0017](0017-a-map-to-explore-and-a-place-to-work.md)          | A map to explore, and a place to work                                            | Accepted                                         |
| [0018](0018-five-sections.md)                                 | Five sections in the menu                                                        | Accepted, menu replaced by 0060                  |
| [0019](0019-the-home-page-shows-the-work.md)                  | The home page shows the work                                                     | Accepted, contents replaced by 0062              |
| [0020](0020-follow-a-name-through-an-incident.md)             | Players follow a name through an incident, and the page never says what matters  | Accepted                                         |
| [0021](0021-an-unfinished-incident-stays-in-the-browser.md)   | An unfinished incident stays in the browser, as what the player did              | Accepted                                         |
| [0022](0022-bug-hunt-as-a-list.md)                            | Bug Hunt is a map and a list                                                     | Accepted                                         |
| [0023](0023-practice-without-a-score.md)                      | Levels can be practiced without a score                                          | Accepted                                         |
| [0024](0024-a-lab-keeps-every-run-as-a-design.md)             | A lab keeps every Run as a design, and plays it again when it's needed           | Proposed                                         |
| [0025](0025-visitors-can-send-feedback.md)                    | Visitors can send feedback without an account                                    | Accepted, reading replaced by 0056               |
| [0026](0026-every-galaxy-is-open.md)                          | Every galaxy is open from the start                                              | Accepted                                         |
| [0027](0027-learn-is-organized-by-category.md)                | Learn is organized by category                                                   | Accepted                                         |
| [0028](0028-the-site-counts-plays.md)                         | The site counts how often things are started and solved                          | Accepted, changed by 0055, 0078 and 0080         |
| [0029](0029-lessons-can-have-experiments.md)                  | A Lesson can have experiments that the reader changes                            | Accepted                                         |
| [0030](0030-ordinary-names-first.md)                          | The site uses the names people use at work                                       | Accepted                                         |
| [0031](0031-incidents-can-run-on-postgresql.md)               | An incident can run on PostgreSQL and show its query plans                       | Accepted, PGlite on the site changed by 0070     |
| [0032](0032-the-site-counts-crashes.md)                       | The site counts crashes in its own code                                          | Accepted, reading replaced by 0055               |
| [0033](0033-solved-bugs-lead-to-lessons.md)                   | A solved bug leads to its lesson, and a lesson leads to a bug                    | Accepted, point 3 replaced by 0061               |
| [0034](0034-interviews-are-compared-not-scored.md)            | A Practice interview is compared by the player, and never scored                 | Accepted                                         |
| [0035](0035-code-reviews-have-planted-problems.md)            | Code reviews have planted problems that CI proves                                | Accepted                                         |
| [0036](0036-interview-practice.md)                            | Questions are practiced out loud, and the player marks how it went               | Accepted                                         |
| [0037](0037-lessons-have-pages-of-their-own.md)               | Lessons have pages of their own, written by the build                            | Accepted, 404s replaced by 0046, point 4 by 0047 |
| [0038](0038-interview-plan.md)                                | An interview plan is one ordered list, cut into days                             | Accepted                                         |
| [0039](0039-browser-lessons-run-in-chromium.md)               | Lesson examples about HTML and CSS run in Chromium                               | Accepted                                         |
| [0040](0040-java-examples-can-have-several-files.md)          | A Java or Spring example can show the files of a project                         | Accepted                                         |
| [0041](0041-react-examples-show-files-steps-and-changes.md)   | React examples show component files, the steps on the page and what changes      | Accepted                                         |
| [0042](0042-browser-examples-are-pages.md)                    | Examples about HTML and CSS are pages, and their results are measured            | Accepted                                         |
| [0043](0043-players-can-sign-in-with-google.md)               | Players can sign in with Google too                                              | Accepted                                         |
| [0044](0044-a-reset-lists-what-it-keeps.md)                   | A reset lists what it keeps, not what it deletes                                 | Accepted                                         |
| [0045](0045-previous-and-next-follow-the-list.md)             | Previous and Next follow the list the player came from                           | Accepted                                         |
| [0046](0046-plain-addresses-and-real-404s.md)                 | Plain addresses lead to their section, and the rest answer 404                   | Accepted, point 4 replaced by 0047               |
| [0047](0047-one-module-for-addresses-and-pages-for-topics.md) | One module knows every address, and topics get pages of their own                | Accepted                                         |
| [0048](0048-a-problems-page-starts-with-the-task.md)          | A Problem's page has the task in it, and never the answer                        | Accepted                                         |
| [0049](0049-incidents-and-code-reviews-have-pages.md)         | Incidents and code reviews have pages of their own                               | Accepted                                         |
| [0050](0050-labs-have-pages.md)                               | Labs have pages of their own at `/labs/<id>`                                     | Accepted                                         |
| [0051](0051-a-bugs-address-says-what-was-noticed.md)          | A bug's address says what somebody noticed, not what the bug is                  | Accepted                                         |
| [0052](0052-progress-leads-with-what-to-do-next.md)           | Progress leads with what to do next, and counts in bars                          | Accepted                                         |
| [0053](0053-only-listed-accounts-open-admin.md)               | Only the accounts on a list can open admin                                       | Accepted                                         |
| [0054](0054-players-choose-a-name-and-an-avatar.md)           | Players choose a name and one of our avatars                                     | Accepted                                         |
| [0055](0055-admin-shows-totals.md)                            | Admin shows totals, never one player                                             | Accepted, partly replaced by 0078                |
| [0056](0056-admins-read-feedback-on-the-site.md)              | Admins read feedback on the site                                                 | Accepted                                         |
| [0057](0057-an-email-says-that-messages-arrived.md)           | An email says that messages have arrived                                         | Accepted, with 0081                              |
| [0059](0059-settings-have-one-page.md)                        | Settings have one page, and stay in the browser                                  | Accepted                                         |
| [0060](0060-the-menu-follows-what-you-came-to-do.md)          | The menu follows what a visitor came to do                                       | Accepted                                         |
| [0061](0061-every-finished-page-has-a-next-step.md)           | Every finished page has a next step                                              | Accepted, point 6 replaced by 0080               |
| [0062](0062-the-home-page-has-one-first-step.md)              | The home page has one first step                                                 | Accepted, returning players replaced by 0082     |
| [0063](0063-a-profile-shows-what-a-player-has-done.md)        | A profile shows who the player is and what they have done                        | Accepted                                         |
| [0065](0065-main-releases-itself.md)                          | `main` releases itself, and a check runs once for the same files                 | Accepted                                         |
| [0066](0066-languages-can-share-a-lesson.md)                  | Languages can share a lesson                                                     | Accepted                                         |
| [0067](0067-an-own-crowd-never-counts.md)                     | A lab can take a crowd of the player's own, which never counts                   | Accepted                                         |
| [0068](0068-one-language-for-the-whole-site.md)               | One language for the whole site, and solutions in Java and Python                | Accepted                                         |
| [0069](0069-a-lesson-can-change-only-its-code.md)             | A lesson can change only its code with the language                              | Accepted, changed in part by 0073 and 0074       |
| [0070](0070-problems-in-sql-run-on-postgresql.md)             | A Problem can be in SQL, on PostgreSQL in the player's browser                   | Accepted                                         |
| [0071](0071-values-sit-beside-the-code.md)                    | Values from the run sit beside the code                                          | Accepted                                         |
| [0072](0072-folders-import-each-other-one-way.md)             | Folders import each other one way, and lint checks it                            | Accepted                                         |
| [0073](0073-lessons-can-query-postgresql-from-code.md)        | Lessons can query PostgreSQL from code in every language                         | Accepted                                         |
| [0074](0074-versions-can-print-different-things.md)           | The versions of an example can print different things                            | Accepted                                         |
| [0075](0075-a-path-goes-across-tracks-to-one-skill.md)        | A Path goes across Tracks to one skill                                           | Accepted, point 4 changed by 0076                |
| [0076](0076-pages-follow-the-path-somebody-is-on.md)          | Pages follow the Path somebody is on                                             | Accepted                                         |
| [0077](0077-every-call-to-the-api-has-a-limit.md)             | Every call to the API has a limit                                                | Accepted, the limit for plays replaced by 0080   |
| [0078](0078-admin-shows-what-an-account-does.md)              | Admin shows what an account does                                                 | Accepted                                         |
| [0079](0079-an-admin-can-limit-or-block-an-account.md)        | An admin can limit or block an account                                           | Accepted                                         |
| [0080](0080-playing-takes-an-account.md)                      | Playing takes an account                                                         | Accepted                                         |
| [0081](0081-an-email-says-an-account-needs-a-look.md)         | An email says that an account needs a look                                       | Accepted                                         |
| [0082](0082-the-home-page-is-the-same-for-everyone.md)        | The home page is the same for everyone, and Continue leads players back          | Accepted                                         |
