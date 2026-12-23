Get the simple cases out of the way first. If the two are identical, nothing has changed. If one of them isn't an object, or they're different kinds of thing, something has. What's left is two lists, two dates or two plain objects.

Dates need their own line, because everything they know is hidden: `Object.keys(new Date())` is empty, so all dates look alike to code that goes by keys.

For the rest, take the keys of both sides and compare each value with the same function. A missing key reads as `undefined`, which is just what the brief wants. The one exception is a key such as `toString`, which every object inherits, so the solution asks `Object.hasOwn` first. Lists work too, since their keys are 0, 1, 2 and so on.

`JSON.stringify(a) !== JSON.stringify(b)` is the quick way, and it's wrong when the keys come in another order. That happens as soon as the server and the form build their objects differently. In a real project you'd use a library such as `fast-deep-equal`, or `isDeepStrictEqual` in Node. Interviewers ask you to write it because it shows how you think about edge cases.
