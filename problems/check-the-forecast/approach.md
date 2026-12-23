Data from outside is `unknown`, whatever the documentation says. Writing `data as Forecast` makes TypeScript happy and checks nothing. The mistake then shows up later, somewhere on the page, as `NaN` or "Cannot read properties of undefined".

Each check narrows the type a little further, and by the end TypeScript agrees that it's a `Forecast` without a single `as`. If you find yourself reaching for one, a check is missing.

Compare with `typeof`, and don't ask whether a value is truthy. A high of 0 degrees is an ordinary winter day.

An error that names the place saves an hour of searching. "Something is wrong" would be true as well.

In a project you'd describe the shape with a library such as Zod, which writes these checks and the type for you. After doing one by hand, you'll know what it does.
