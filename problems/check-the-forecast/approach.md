The function has to guarantee that the value it returns really is a `Forecast`, and that the error for any other data says which field is wrong.

The solution uses **input validation**, the practice of checking whether data meets a program's requirements before the program uses it. A **type assertion** such as `data as Forecast` can't replace it. An assertion tells the compiler which type a value has, and nothing is checked at run time. Wrong data would then cause an error later, in code that has nothing to do with it.

The checks go from the outside to the inside, because a field can only be read once it's certain that the value around it is an object:

1. Check that the data is an object.
2. Check that `city` is a string and that `days` is an array.
3. For each day, check that it's an object, that `date` is a string and that `high` is a number.
4. If a day has a value for `rain`, check that it's a number.
5. Return a new object that only contains the checked fields.

The first check that fails throws an error with the path of the field, such as `days[0].high`, and the type that it should have. This is how the second example is checked:

| Path           | Should be | Result                               |
| -------------- | --------- | ------------------------------------ |
| `forecast`     | an object | correct                              |
| `city`         | a string  | correct                              |
| `days`         | an array  | correct                              |
| `days[0]`      | an object | correct                              |
| `days[0].date` | a string  | correct                              |
| `days[0].high` | a number  | it's a string, so an error is thrown |

With each of these checks, TypeScript refines the type of a value to a more specific one, which is called **narrowing**. The new object in step 5 therefore has the type `Forecast` without an assertion.

The checks use `typeof`, and not whether a value is truthy, because a high of 0 degrees is valid. For `null` and for arrays, `typeof` returns `'object'` too, so the check for an object has to exclude both.

In production, a library such as Zod often does this work. It checks data against a **schema**, a description of the fields and types that the data must have, and TypeScript derives the type from the same schema.

### A follow-up question

Answer out loud before you open the points: **where in an app would you run this check, and what should happen when it fails?**

<details>
<summary>What a good answer covers</summary>

- **Where:** Once, at the edge of the app, right where the response comes in. The code behind it can then rely on the type and doesn't check again.
- **When it fails:** Log which field was wrong, so that you notice when the other company changes something. Show the last good forecast or a message. Trying again rarely helps, because the next response has the same shape.
- **All or nothing:** This version rejects the whole forecast because of one bad day. Leaving out that day keeps the page working, but then somebody has to be told that a day is missing. Either can be right.
- **What shouldn't fail:** A field you don't know. The other company can then add one without breaking your page.

</details>
