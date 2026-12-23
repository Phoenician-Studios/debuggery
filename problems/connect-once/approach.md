The returned function closes over a variable that remembers what happened. The state here is one of two things, "not run" or "ran, with this result", and holding the result in a small object says that directly. `null` means it hasn't run, and an object means it has, even if the value inside is `undefined`.

The assignment happens after `setup()` returns. If `setup` throws, the line never completes, the state stays `null`, and the next call tries again without any `try`/`catch`.

That only works for a `setup` that finishes before it returns. An async one hands back a promise straight away, and you'd remember that promise even if it fails later.
