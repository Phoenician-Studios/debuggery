# 0056: Admins read feedback on the site

Status: Accepted (2026-12-26)

## Context

[0025](0025-visitors-can-send-feedback.md) kept messages out of the API, because nothing on the site could tell its owner from anyone else. Reading them takes a query in Cloudflare's console, and nothing shows which ones have been dealt with. A message is deleted after 90 days whether anyone read it or not. Since [0053](0053-only-listed-accounts-open-admin.md) the API knows who's an admin.

| Option                          | Why it's good                                          | What it costs                                                |
| ------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------ |
| Keep reading them in Cloudflare | Nothing to build, and nothing new that could leak them | A query each time, and no way to tell what's been dealt with |
| A page in admin                 | Read and dealt with in one place, on a phone too       | Strangers' words are now one admin session away              |
| A Jira ticket for every message | Nothing to build a page for                            | A token to look after, and spam in our list of work          |

## Decision

This replaces "No way to read it through the API" in 0025. Everything else there stands.

**Who can read it.** `GET /api/admin/feedback` is behind the gate from 0053, and answers with the messages and nothing about who sent them, because we don't know.

**Handled or not.** A message has one mark, and any admin can set it or take it back. Handled ones are hidden until somebody asks for them. We don't keep who marked a message or when.

**Handled doesn't change when it's deleted.** Every message still goes after 90 days. The page says after which date, so that anything worth keeping becomes a ticket in time.

**It's always text.** The page never turns a message into HTML or a link. The page that the message is about is a link, and the API only accepts an address of ours there.

**Turning one into a ticket is a person's step.** A button copies a draft in Markdown with the message as a quote. Each line of it is inside the quote, so none can pass for ours. Someone reads it, rewrites it and pastes it into Jira. The site has no access to Jira.

## Consequences

- An admin's session can now read what visitors wrote. Whoever leaves the list loses that with their next request.
- The page gets the newest 200 that are open and the newest 200 that are handled. Handled ones never push out one that's still open.
- Two admins can mark the same message at the same time. The last one counts.
- The daily check that reads new messages in the database ([0025](0025-visitors-can-send-feedback.md)) works as before, and can leave out the handled ones.
