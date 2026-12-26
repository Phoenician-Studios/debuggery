# 0064: Players can send support tickets

Status: Accepted (2026-12-26)

## Context

Feedback is anonymous ([0025](0025-visitors-can-send-feedback.md)), so we can't write back. Someone who can't sign in or has lost progress needs an answer. Until now the privacy page sent them to GitHub issues, which take an account and are public.

An answer needs an address, and the site has never stored one.

| Option                                       | Why it's good                                    | What it costs                                                               |
| -------------------------------------------- | ------------------------------------------------ | --------------------------------------------------------------------------- |
| An optional address on the feedback form     | One form                                         | Feedback is no longer clearly anonymous, and questions get lost among ideas |
| Support only for signed-in players           | We know which account it's about                 | Shuts out anyone who can't sign in, who needs it most                       |
| A help desk service, or a mailbox we publish | Nothing to build                                 | Another company or a mailbox keeps the messages, and spam finds the address |
| A form of its own that asks for an address   | Works for everyone, and feedback stays anonymous | Personal data to look after and delete                                      |

## Decision

**A form of its own at `#/support`.** It asks for an email address and a message. It adds the page the player came from, unless they take it off. Feedback and support link to each other, and each says what the other is for. Support is under More in the menu, where [0060](0060-the-menu-follows-what-you-came-to-do.md) kept a place for it.

**It works without an account, and we don't save who was signed in.** An address proves nothing: anyone can type someone else's. We never change or delete an account because of an address alone. The site stores no address for an account, so there's nothing to compare it with either.

**A ticket gets a random number,** such as `K7M2-9QXP`, and the player sees it after sending. It's only a name to mention later. No page or request opens a ticket with it, and it doesn't give away how many tickets there are.

**The site never sends a confirmation by itself.** If it did, anyone could use the form to send our emails to other people. The page shows the address after sending instead, so that a typo is noticed.

**A ticket is open, answered or closed.** Admins read tickets at `#/admin/support` and set the state. As in [0056](0056-admins-read-feedback-on-the-site.md), a message is always shown as text.

**Only admins read them.** The daily check that reads feedback leaves support tickets alone. They aren't copied to Jira, and the [inbox notice](0057-an-email-says-that-messages-arrived.md) counts them without the address or the message. Neither ever goes to the logs.

**We delete a ticket 90 days after its last message,** with the address in it. Changing the state isn't a message, so it doesn't add any time.

**Limits.** One network address can send two tickets a minute, and the site takes 200 a day. As with feedback, Cloudflare counts the addresses and we never store them. When the day is full, the form says so, keeps what was written, and asks the player to try again tomorrow. It doesn't point to GitHub, because what people write here is often private.

## Consequences

- The site now stores email addresses. The privacy page says which, what for and until when.
- An admin's session can read them. Whoever leaves the list in [0053](0053-only-listed-accounts-open-admin.md) loses that with their next request.
- One determined person can fill the form for a day. We accept that, because the alternative is a captcha from another company.
- A player who mistypes the address and doesn't notice never gets an answer.
- Deleting one ticket early, because somebody asks, is done by hand in Cloudflare's console.
- A request to do something to an account needs proof that comes from being signed in. The site can already delete an account and its progress that way.
- Writing the answer needs a service that can send email to anyone. That's a decision of its own.
