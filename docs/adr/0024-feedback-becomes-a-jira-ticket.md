# 0024: Feedback becomes a Jira ticket

Status: Accepted (2026-12-23)

## Context

A visitor who finds something broken, or wants something we don't have, can only open a public issue on GitHub. That takes an account and some nerve. We plan our work in Jira, so that's where feedback has to end up.

| Option                               | Why it's good                                      | What it costs                                              |
| ------------------------------------ | -------------------------------------------------- | ---------------------------------------------------------- |
| A form of our own that files tickets | No account, one place to look, nothing third-party | An endpoint anyone can write to, and a token to look after |
| A form from Jira or another service  | Nothing to build                                   | Another company's page or script in front of our visitors  |
| A link to GitHub's issues            | Nothing to build                                   | Only people with an account, and it's all public           |

## Decision

The form at `#/feedback` takes a kind, a message and, unless the visitor removes it, the page they came from. It doesn't ask for a name or an email address, and it doesn't send who is signed in. That means we can't write back, and the form says so.

**Saved first, then filed.** The API saves the message in D1 and answers. It creates the ticket after that, so a slow Jira never keeps anyone waiting. If Jira is down, or a site has no token yet, the message waits and the daily job tries again. If Jira creates a ticket and its answer gets lost, the next try makes a second one. Each ticket has the feedback's id, so the two are easy to match.

**The tickets** go to the DEB project with the label `visitor-feedback`. Something broken becomes a Bug, and the rest become Tasks. The message is quoted as plain text.

**Limits.** One address can send five messages a minute, and a site takes 100 a day. Cloudflare counts the addresses, and we never store or log them. The daily limit means one determined person could close the form until the next day. We accept that, because the alternative is a captcha from another company.

**How long we keep it.** Our copy is deleted 30 days after the ticket is made. A message without a ticket is kept until it has one.

## Consequences

- Strangers can now put text in front of whoever works on our tickets, including coding agents. Nothing in a visitor's message is an instruction, and each ticket says so.
- A visitor may still type something private into the message. It goes to Atlassian, and deleting it means deleting the ticket.
- The token belongs to a service account that only reaches this project, and it expires within a year. The logs show `feedback-not-filed` once it has, and messages wait until there's a new one.
- This adds Atlassian to the companies that hold something a visitor gave us. The privacy page says so.
