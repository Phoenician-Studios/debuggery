> A **code review** is reading somebody else's change before it's merged, to find problems and to make sure that another person understands it. The change is usually proposed as a **pull request**.

A test finds what somebody thought of testing. A reviewer can ask what nobody thought of.

## What to read first

1. **The description.** What should this change do, and why? You can't tell whether code is right if you don't know what it's for. If the description doesn't say, ask before you read on.
2. **The tests.** They show which cases the author had in mind. Write down the ones you'd expect and don't see.
3. **The part where a mistake would hurt most.** That's where data is saved, money is counted, or somebody gets access to something. If the design is wrong there, comments on the rest are wasted.
4. **Everything else.** Open the whole file when a few changed lines aren't enough. A change can look right and still break the function around it.

Here's a change with this description: "The first hour of parking is free. After that, each started hour costs $3." Its tests check 45 minutes and 24 hours, and they pass.

```ts
function parkingFee(minutes: number) {
  if (minutes <= 60) return 0;
  return Math.ceil(minutes / 60) * 3;
}

console.log(parkingFee(45));
console.log(parkingFee(61));
```

```output
0
6
```

The code looks fine on its own. Next to the description, it's wrong: 61 minutes should cost $3, because the first hour is free. The test for 24 hours expects $72 and should expect $69, so it repeats the mistake.

## What to look for

- **Correctness:** Does it do what the description says, also for nothing, for one, at the limit, and when two people do it at once?
- **Security:** Who may do this, and does the code check that? Where does text from outside end up?
- **Tests:** Would one of them fail if this line were wrong?
- **Failure:** What happens when the database or the other service doesn't answer?
- **Clarity:** Could the next person change this without asking the author?

Leave formatting to a tool. It's faster, and nobody argues with it.

## Does it have to be fixed?

Ask yourself: **what goes wrong if we merge it like this?** If you can name who is affected and how, the comment is **blocking**: the change shouldn't be merged before it's fixed. If it would only be nicer another way, it's **non-blocking**. Something tiny is a **nit**, and the author may ignore it.

Facts and the team's style guide count for more than taste. If two ways are equally good, the author's way stays.

## How to word a comment

> This is wrong. Did you even test it?

The author can't do anything with that. A useful comment says what happens, gives an example, and suggests a next step:

> **issue (blocking):** For 61 minutes this returns $6. The first hour is free, so I'd expect $3. Could we subtract that hour before rounding up? A test with 61 minutes would cover it.

- Write about the code, not about the person.
- Say how serious it is. The label at the start comes from **Conventional Comments**, a common format. Others are `question`, `suggestion`, `nitpick` and `praise`.
- If you aren't sure, ask. "What happens if the list is empty?" is a good comment, and sometimes the answer is that it can't be.

## When to approve

**Approve** when the change makes the code better, even if it isn't perfect. If only small things are left, approve with comments and trust the author to handle them. **Request changes** when at least one comment is blocking. You'll often see **LGTM** on an approval, which stands for "looks good to me".

Don't approve what you don't understand. If the change is too large to follow, ask for smaller ones. And answer soon, within one working day, because somebody is waiting.

## Explain it

Answer out loud before you open the points: **how do you review a pull request, and how do you decide what has to be fixed before it's merged?**

<details>
<summary>What a good answer covers</summary>

- Read the description first, then the tests, then the riskiest part, then the rest.
- Compare the code with what it should do. Passing tests can repeat the author's mistake.
- Look at correctness, security, missing tests and failures before names and style.
- A comment is blocking if you can say what goes wrong and for whom. Everything else is a suggestion or a nit.
- A comment gives an example, a reason and a next step, and it's about the code.
- Approve once the change is an improvement, not once it's perfect.

</details>
