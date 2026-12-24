Data from outside is `unknown`, whatever the documentation says. Writing `data as Forecast` makes TypeScript happy and checks nothing. The mistake then shows up later, somewhere on the page, as `NaN` or "Cannot read properties of undefined".

Each check narrows the type a little further, and by the end TypeScript agrees that it's a `Forecast` without a single `as`. If you find yourself reaching for one, a check is missing.

Compare with `typeof`, and don't ask whether a value is truthy. A high of 0 degrees is an ordinary winter day.

An error that names the place saves an hour of searching. "Something is wrong" would be true as well.

In a project you'd describe the shape with a library such as Zod, which writes these checks and the type for you. After doing one by hand, you'll know what it does.

### A follow-up question

Answer out loud before you open the points: **where in an app would you run this check, and what should happen when it fails?**

<details>
<summary>What a good answer covers</summary>

- **Where:** Once, at the edge of the app, right where the answer comes in. The code behind it can then rely on the type and doesn't check again.
- **When it fails:** Log which field was wrong, so that you notice when the other company changes something. Show the last good forecast or a message. Trying again rarely helps, because the next answer has the same shape.
- **All or nothing:** This version rejects the whole forecast because of one bad day. Leaving out that day keeps the page working, but then somebody has to be told that a day is missing. Either can be right.
- **What shouldn't fail:** A field you don't know. The other company can then add one without breaking your page.

</details>
