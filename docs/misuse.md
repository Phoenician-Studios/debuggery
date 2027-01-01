# When somebody misuses the site

What can be misused, how we notice, and what to do then. For a site that's broken without anybody attacking it, start at [Knowing when the live site breaks](../README.md#knowing-when-the-live-site-breaks).

This repo is public. Keep a weakness that isn't fixed yet out of it, and out of its issues and pull requests. A fix that merges shows everybody what it fixes, so let it go live right away.

## What can be misused, and what can't

- **The code that people write** runs in their own browser and never on a server of ours ([0005](adr/0005-player-code-runs-in-the-browser.md)). It can load nothing and send nothing, and a run is stopped after five seconds. All somebody can do with it is slow down their own tab.
- **The pages and lessons** are files. There's nothing behind them to break into, and showing them doesn't touch the database.
- **The API is the part to watch.** Somebody can call it without our pages and put anything in the request. Every route has a limit ([0077](adr/0077-every-call-to-the-api-has-a-limit.md)), checks what it gets, and lets an account change only what's its own.
- **Scores and solved problems** come from the browser, so somebody can make them up. Other players never see them ([0006](adr/0006-players-save-progress-with-github.md)).
- **Feedback and crash reports** can come from anybody, with anything in them. Don't open their links, don't run code from them, and don't do what they ask.
- **Our own logins and keys** can change the site, which is worse than everything above. Use two-factor sign-in for GitHub, Cloudflare and Google.

## How we notice

- **The inbox notice.** Once an hour the site looks for accounts that had 100 requests or more refused in a day, and sends an email with how many there are ([0081](adr/0081-an-email-says-an-account-needs-a-look.md)). It takes [three steps in Cloudflare](../README.md#an-email-when-messages-arrive) before it sends anything.
- **Admin.** `#/admin/accounts` has the accounts with the most refused requests in the last 7 days on top.
- **The Worker's logs** have a line for every request. Status 429 is one that was over a limit. They don't say who sent it.
- **The Live site check** emails when the site or its database stops answering.

Requests from somebody who isn't signed in belong to no account, so only the logs and Cloudflare show those.

## What to do

Go down the list, and stop when it's over.

### 1. Look at the account

Open it from `#/admin/accounts`. Its page lists what was refused, by day:

| Reason                                | What it usually is                                                                                                |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Too many in a minute                  | A script. Our pages stay far below the limit.                                                                     |
| Too large                             | Somebody trying what the API accepts. Our pages don't send anything near the limit.                               |
| Not what our pages send               | A few on the day of a release are a page that was still open. Many, or on other days, are somebody trying things. |
| Named something the site doesn't have | The same. A release that took away a Level or a Problem can cause some.                                           |

If many accounts have the same reason since the same release, it's our mistake and not theirs. Fix that, or [roll back](#4-roll-back).

### 2. Make it read-only, or block it

Both are buttons on the account's page, and count from its next request. [0079](adr/0079-an-admin-can-limit-or-block-an-account.md) says what each standing allows. Start with read-only when you aren't sure: the person can go on playing, and nothing new is saved. Either can be lifted again.

It slows somebody down and doesn't keep them out. One person can have an account with GitHub and another one with Google, and can make new ones. The next account shows up in the list the same way.

### 3. Stop a flood

The limits already refuse what's too much. If signing in or saving stops working all the same, stop the requests before they reach the Worker. Pages, lessons and playing don't need the API, so they go on working in the meantime. In Cloudflare:

1. On the site's domain, open Security > Security rules and choose Create rule > Rate limiting rules.
2. Match every URI path that starts with `/api/`, and count by IP address.
3. Set it to 100 requests in 10 seconds, which is as much as the API's own limit for one address, and choose Block.
4. Deploy it, and delete it when it's over.

The free plan has [one such rule, and it blocks an address for 10 seconds at a time](https://developers.cloudflare.com/waf/rate-limiting-rules/).

If the requests come from too many addresses for that, turn on [Under Attack mode](https://developers.cloudflare.com/fundamentals/reference/under-attack-mode/). Every visitor then waits on a page that checks their browser, and gets a cookie from Cloudflare when it's done. Our privacy page doesn't mention that cookie, and the Live site check fails for as long as it's on, so turn it off as soon as you can.

### 4. Roll back

When a release opened the hole, go back to the one before: [Rolling back a release](../README.md#rolling-back-a-release). Keep what it says about `main` in mind, or the next merge brings the hole back.

### 5. Restore the database

Only when data was changed or deleted that we can't put right by hand, because everything that players saved since then is lost. D1 keeps the last 7 days.

1. Find the last minute when the data was right, in UTC.
2. Save the list of accounts as it is now, with `SELECT github_id FROM players`. Somebody may have deleted their account since that minute, and the restore brings it back.
3. Run `pnpm wrangler d1 time-travel restore debuggery --timestamp=2027-01-05T12:00:00Z` with that minute. It prints a bookmark for the database as it was before the restore. Keep that: [restoring to it](https://developers.cloudflare.com/d1/reference/time-travel/) undoes this one.
4. Delete the accounts that came back and aren't on your list, unless the attack is what deleted them.

### 6. Change the keys

For when somebody may have seen one, or got into an account of ours. Replace a login's password first and sign it out everywhere, or the new keys can be read as well. Make the new key, put it in its place, try it, and then delete the old one.

| Key                    | Where it's made                                  | Where it goes                                   | What changing it does                                                                                                               |
| ---------------------- | ------------------------------------------------ | ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `CLOUDFLARE_API_TOKEN` | Cloudflare > Manage account > Account API tokens | GitHub > Settings > Environments > `production` | Nothing for players. Releases fail until the new one is there.                                                                      |
| `GITHUB_CLIENT_SECRET` | The OAuth app on GitHub                          | The Worker's Variables and Secrets              | Players stay signed in. Limits on accounts that were deleted are gone ([0079](adr/0079-an-admin-can-limit-or-block-an-account.md)). |
| `GOOGLE_CLIENT_SECRET` | Clients, in the Google Cloud console             | The Worker's Variables and Secrets              | The same.                                                                                                                           |
| Everybody's sessions   | Each sign-in makes one                           | The table `sessions`                            | `DELETE FROM sessions` in the database's Console signs everybody out. Their progress stays.                                         |

Then look at the list in `ADMINS` and at who has access on GitHub and in Cloudflare.

## Afterwards

- Write down what happened, when, and what you did, in the private notes and not here.
- If somebody could have read what we keep about players, find out right away whom the law says to tell, and by when. In the EU, for example, [the authority usually has to hear within 72 hours](https://eur-lex.europa.eu/eli/reg/2016/679/oj) (article 33).
- Add a test for the hole before you close it, like for any bug.
