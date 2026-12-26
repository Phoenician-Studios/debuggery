# 0054: Players choose a name and one of our avatars

Status: Accepted (2026-12-26)

Adds to [0006](0006-players-save-progress-with-github.md) and [0043](0043-players-can-sign-in-with-google.md).

## Context

The site shows a player by their GitHub username or their first name from Google, and there was no way to change that. The username is often an old handle, and a first name can be more than somebody wants on a shared screen. The site also copies it again at every sign-in, so a name changed in the same place would be lost the next time.

Showing the photo from GitHub or Google was the other way to make an account feel like the player's own. It would mean storing a photo of a person or loading it from another company's server on every page, and 0006 promises that we don't store one.

## Decision

1. A player can choose a name and an avatar on the Account page. Both are optional, and both are private: they show only to the player, in the header and on the Account page.
2. The chosen name is kept apart from the one from GitHub or Google, which goes on being updated at every sign-in. Clearing the chosen name brings that one back.
3. A name has 1 to 30 characters, not counting spaces at either end. Letters from any language, accents and emoji are fine. Line breaks, control characters and characters that change the direction of the text are refused, and so is a name that nobody could see. The API checks this, and the form uses the same rule.
4. Avatars come from a set of our own, and the API saves nothing but the id of one of them. Nobody can upload a photo, and we don't fetch one from GitHub or Google.
5. An avatar can leave the set. Its players then get the default, which is also what everybody has before they choose.
6. Each avatar is a file of its own in `web/public/avatars`. A player downloads the one they have, and a page that was open before a new avatar came out can still show it.

What we store about a player grows by two fields:

| Data            | Why                                                        |
| --------------- | ---------------------------------------------------------- |
| The chosen name | To show it instead of the username or the first name       |
| The avatar's id | To show the picture on every device the player signs in on |

They're deleted with the account, like everything else in 0006.

## Consequences

- A chosen name is text that a player wrote, the first we keep with an account. It never goes in the logs.
- Nobody checks names for bad words, because nobody else sees them. If profiles become public or names appear beside other players', that needs a new decision first.
- Both columns can be empty, so the release before this one works with the new database and we can roll back.
- To add an avatar, add its file, its id in `shared/profile.ts` and its name in `NameAndAvatarForm.tsx`.
- The set is twelve things from space, to go with the galaxy map. They were drawn for Debuggery as SVG, so no license applies and each one is a small file. Each has its own outline and its own background color, because the header shows them 24 pixels wide. The planet is the default.
