# 0081: An email says that an account needs a look

Status: Accepted (2027-01-01)

Adds to [0057](0057-an-email-says-that-messages-arrived.md), which covers how the email is sent.

## Context

Admin shows how many requests we refused an account ([0078](0078-admin-shows-what-an-account-does.md)), and can limit or block it ([0079](0079-an-admin-can-limit-or-block-an-account.md)). That only helps when somebody looks, and nobody opens that page every day.

| Option                              | Why it's good                                | What it costs                                                           |
| ----------------------------------- | -------------------------------------------- | ----------------------------------------------------------------------- |
| An email the moment it happens      | There at once                                | Every refused request has to count and decide, in the middle of a flood |
| The email we have, once an hour     | Nothing new to set up, and one email at most | Up to an hour's wait                                                    |
| Limit the account without asking us | Works while everybody sleeps                 | 0079 decided against it: some refused requests are our own fault        |

## Decision

**The hourly email also counts accounts that need a look.** That's an account with 100 refused requests or more in one day, in UTC, for any reasons together. A page of ours that stays open through a release causes a few, and 100 is well above that.

**It says how many accounts, and not which ones.** What an account does stays in admin, where it's deleted after 90 days. A mailbox would keep it for good.

**One account counts once a day.** If it goes on the next day, the next day's email says so again.

**Two kinds are left out:** accounts that are blocked already, and days longer than 7 days ago. The list in admin goes by the last 7 days, so the accounts that the email counts are near the top of it.

**What to do then** is in [docs/misuse.md](../misuse.md), and the email links to it.

## Consequences

- Somebody who stays below 100 a day isn't announced. Admin still shows them.
- Requests from somebody who isn't signed in belong to no account, so the email says nothing about those.
- Like with messages, an email that fails is tried again an hour later, and nothing is sent while no address is set.
