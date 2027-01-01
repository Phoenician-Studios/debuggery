# 0057: An email says that messages have arrived

Status: Accepted (2026-12-26). [0081](0081-an-email-says-an-account-needs-a-look.md) adds accounts that need a look to the email.

## Context

Feedback waits in admin ([0056](0056-admins-read-feedback-on-the-site.md)) until somebody thinks of looking, and a message is deleted after 90 days whether anyone did or not. The site has never sent an email.

| Option                                   | Why it's good                                                     | What it costs                                                              |
| ---------------------------------------- | ----------------------------------------------------------------- | -------------------------------------------------------------------------- |
| An email as each message is saved        | There at once                                                     | A flood of messages is a flood of emails, unless something else holds back |
| A look for new messages every hour       | One email at most, and saving a message has nothing to do with it | Up to an hour's wait                                                       |
| Cloudflare sends it                      | Free to an address confirmed there, and no key or company to add  | Only reaches confirmed addresses, so it can't be used to answer a visitor  |
| An email service such as Plunk or Resend | Can write to anyone                                               | A key to look after, for an email that only ever goes to one person        |

## Decision

**Once an hour, the site looks for new messages** and sends one email when there are any. New means that no earlier email counted it and no admin has handled it.

**It says how many, with a link to admin, and nothing else.** What visitors write stays on the site, where it's deleted after 90 days. A mailbox would keep it for good.

**When it can't be sent, the messages are still there.** Saving a message and telling us about it are two separate runs. A message is marked as announced only after the email that counted it has been sent, so the next hour tries again. The failure goes to the logs with Cloudflare's code for it. Cloudflare's full message is left out, because it can contain the address.

**The address is a secret on the Worker,** called `NOTICE_ADDRESS`, because this repo is public. Without it the site sends nothing. Dev doesn't have one.

**Cloudflare sends it,** from `inbox@debuggery.io`. Nobody reads that address.

## Consequences

- If the email goes out and the database fails right after, the next one counts the same messages again. That's better than missing one.
- An email that Cloudflare accepted can still end up in a spam folder. We don't check that it was read.
- Answering visitors needs a service that can write to anyone. That's a decision of its own.
