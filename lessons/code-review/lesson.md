> **Code review** is the practice of having someone other than the author examine a change before it's merged, to find problems and to share knowledge of the code. The change is usually proposed as a **pull request**.

Automated tests cover only the cases that someone thought of. A reviewer can notice the case that nobody considered, or see that a change will cause trouble in another part of the system. A review also means that at least two people understand the change, which matters when something breaks and the author is away.

Reviewing well takes more than reading the changed lines from top to bottom. You need to know what the change is supposed to do, where a mistake would do the most damage, and how to describe a problem so that the author can act on it.

## Decide what to read first

1. **The description.** You can't tell whether code is right until you know what it's for. If the description doesn't say, ask before you read on.
2. **The tests.** They show which cases the author had in mind, so note the ones that you'd expect and don't see.
3. **The riskiest part.** That's usually where data is saved, money is calculated, or access is granted. If the design is wrong there, the author may have to rewrite the rest, and detailed comments on it would be wasted.
4. **Everything else.** Open the whole file when the changed lines aren't enough, because a change can look right and still break the function around it.

Suppose a pull request adds the fee for the luggage lockers at a train station. Its description says: "The first hour is free. After that, each started hour costs $3." The author wrote tests for 45 minutes and for 24 hours, and both pass.

```ts
function lockerFee(minutes: number) {
  if (minutes <= 60) return 0;
  return Math.ceil(minutes / 60) * 3;
}

console.log(lockerFee(45));
console.log(lockerFee(61));
```

```output
0
6
```

Nothing looks wrong with the code until you compare it with the description. After 61 minutes the fee should be $3, because the first hour is free, but the function returns $6. The tests didn't catch it because the author made the same mistake in both places: the one for 24 hours expects $72, and the correct fee is $69.

## What to look for

- **Correctness:** Does it do what the description says, also for an empty input, for a single item, at the limits, and when two people do it at the same time?
- **Security:** Who is allowed to do this, and does the code check it? Where does text from outside end up?
- **Tests:** Would one of them fail if this line were wrong?
- **Failures:** What happens when the database or another service doesn't respond?
- **Clarity:** Could someone else change this code later without asking the author?

Leave formatting to an automated tool. It's faster and more consistent, and it keeps the discussion on questions that need a person.

## Decide whether it has to be fixed

For every problem you find, ask what would go wrong if the change were merged as it is. If you can say who is affected and how, the comment is **blocking**, which means that the change shouldn't be merged until it's resolved. If the code works and you'd only prefer it another way, the comment is **non-blocking**. A very small one, such as a better name for a local variable, is called a **nit**, and the author may ignore it.

Facts and the team's style guide count for more than personal taste. When two approaches are equally good, keep the author's.

## Write comments that the author can act on

Compare two comments on the locker fee:

> This is wrong. Did you even test it?

> **issue (blocking):** For 61 minutes this returns $6. The first hour is free, so I'd expect $3. Could we subtract that hour before rounding up? A test with 61 minutes would cover it.

The first one tells the author only that you're unhappy. The second describes what happens, gives an example, and suggests a next step.

- **Write about the code,** and not about the person who wrote it.
- **Say how serious the problem is,** so that the author knows what to do first. The label in the second comment comes from **Conventional Comments**, a common format. Its other labels include `question`, `suggestion`, `nitpick` and `praise`.
- **Ask when you aren't sure.** "What happens if the list is empty?" is a useful comment, even if the answer is that it can't be.

## When to approve

**Approve** a change once it improves the code, even if it isn't perfect. If only small comments are left, approve it and trust the author to handle them. Many reviewers write **LGTM** when they do, which stands for "looks good to me". **Request changes** when at least one comment is blocking.

Don't approve a change that you don't understand. If it's too large to follow, ask the author to split it. Try to respond within one working day as well, because the author often can't continue until you do.

## Explain it

Answer out loud before you open the points: **how do you review a pull request, and how do you decide what has to be fixed before it's merged?**

<details>
<summary>What a good answer covers</summary>

- Read the description first, then the tests, then the riskiest part, then the rest.
- Compare the code with what it's supposed to do. Tests that pass can repeat the author's mistake.
- Look at correctness, security, failures and missing tests before names and style.
- A comment is blocking if you can say what goes wrong and for whom. Everything else is a suggestion or a nit.
- A comment gives an example, a reason and a next step, and it's about the code.
- Approve once the change is an improvement, even if it isn't perfect.

</details>
