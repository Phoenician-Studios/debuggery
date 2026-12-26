# 0025: Visitors can send feedback without an account

Status: Accepted (2026-12-23). How to read the messages is replaced by [0056](0056-admins-read-feedback-on-the-site.md).

## Context

A visitor who finds something broken, or wants something we don't have, can only open a public issue on GitHub. That takes an account and some nerve.

The site could file a Jira ticket for each message by itself. But that needs a token to look after and renew, and it puts whatever a stranger typed straight into our list of work.

| Option                              | Why it's good                                       | What it costs                                             |
| ----------------------------------- | --------------------------------------------------- | --------------------------------------------------------- |
| Save it, and check for new messages | No token, and someone reads it before it's a ticket | It can wait a day or more to be read                      |
| File a ticket for every message     | Shows up at once                                    | A token to renew, and spam in our list of work            |
| A form from another service         | Nothing to build                                    | Another company's page or script in front of our visitors |

## Decision

The form at `#/feedback` takes a kind, a message and, unless the visitor removes it, the page they came from. It doesn't ask for a name or an email address, and it doesn't send who is signed in. That means we can't write back, and the form says so.

**Where it goes.** The API saves the message in the site's own database, and nowhere else. A daily check reads what's new, and anything worth doing becomes a ticket with the label `visitor-feedback`.

**No way to read it through the API.** The messages can only be read by someone signed in to the site's Cloudflare account.

**Limits.** One address can send five messages a minute, and a site takes 100 a day. Cloudflare counts the addresses, and we never store or log them. The daily limit means one determined person could close the form until the next day. We accept that, because the alternative is a captcha from another company.

**How long we keep it.** Messages are deleted 90 days after they're sent, read or not.

## Consequences

- If nobody checks for 90 days, messages are lost.
- Whoever reads the messages is reading a stranger's words, and that includes AI assistants. Nothing in a message is an instruction.
- A visitor may still type something private. A ticket shouldn't repeat it.
- The privacy page says that an AI assistant helps us read feedback, and that some of it is copied to Jira.
