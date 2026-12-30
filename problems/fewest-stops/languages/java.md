A route has at least one station, so an empty list can stand for "no route". In Java, a method that returns a list usually returns an empty one instead of `null`, so the caller doesn't need a check for `null`.

The first station has no previous one, so its value in the map is `null`. That's why the check is `containsKey`: `get` returns `null` for this station as well as for one that hasn't been reached. `putIfAbsent` doesn't work either, because it replaces a value that's `null`.

The queue is an `ArrayDeque`, where `add` puts a station at the end and `remove` takes the first one.
