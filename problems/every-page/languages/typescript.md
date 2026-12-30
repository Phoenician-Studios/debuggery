The check is `page.nextCursor === null`. `if (page.nextCursor)` would treat a cursor of 0 like a missing one, because 0 is falsy, and the result would be incomplete without any error.
