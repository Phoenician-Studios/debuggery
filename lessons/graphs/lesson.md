> A **graph** is a set of nodes connected by edges. It describes anything made of relationships, such as people who know each other, pages that link to each other or tasks that depend on other tasks.

Interview questions rarely say "graph". They say "depends on", "is connected to" or "can reach".

In code, a `Map` from each thing to its neighbors is usually enough.

```ts
const tells = new Map([
  ['Ana', ['Bo', 'Cy']],
  ['Bo', ['Dee']],
  ['Cy', ['Dee', 'Ana']],
  ['Dee', []],
  ['Eli', ['Ana']],
]);
console.log(tells.get('Cy'));
```

```output
[ 'Dee', 'Ana' ]
```

These connections go one way. Ana tells Bo, but Bo doesn't tell Ana. When a connection goes both ways, store it under both names.

## Walking through it

Who hears a rumor that starts with Ana? Keep a list of people still to visit and a Set of people you've already reached.

```ts
const tells = new Map([
  ['Ana', ['Bo', 'Cy']],
  ['Bo', ['Dee']],
  ['Cy', ['Dee', 'Ana']],
  ['Dee', []],
  ['Eli', ['Ana']],
]);

const reached = new Set(['Ana']);
const toVisit = ['Ana'];
for (const person of toVisit) {
  for (const next of tells.get(person) ?? []) {
    if (reached.has(next)) continue;
    reached.add(next);
    toVisit.push(next);
  }
}
console.log(toVisit);
```

```output
[ 'Ana', 'Bo', 'Cy', 'Dee' ]
```

The loop carries on through people who are added while it runs. The Set is what makes it stop: Cy tells Ana, and without the Set you'd go round between them forever. Eli isn't in the answer, because nobody tells Eli.

## Near first, or deep first

That loop takes the person who has waited longest. So it reaches everyone one step away, then everyone two steps away, and so on. This is called breadth-first search. Use it when the question says "shortest" or "fewest".

Take the newest one instead, and you follow one path to its end before trying another. That's depth-first search, and it's easy to write with a function that calls itself.

```ts
const links = new Map([
  ['home', ['blog', 'shop']],
  ['blog', ['post']],
  ['shop', ['cart']],
]);

function visit(page: string, seen = new Set<string>()): Set<string> {
  if (seen.has(page)) return seen;
  seen.add(page);
  for (const next of links.get(page) ?? []) visit(next, seen);
  return seen;
}
console.log([...visit('home')]);
```

```output
[ 'home', 'blog', 'post', 'shop', 'cart' ]
```

It went all the way to `post` before it looked at `shop`. Depth-first suits questions about what has to come before what, and whether something leads back to itself.

## Going round, or just meeting again

Reaching a place twice doesn't have to mean there's a circle. Bo and Cy both tell Dee, and nothing goes round. A circle is when you come back to something you're _still in the middle of_. If the question is about circles, one Set isn't enough. You need to know which places are on the path you're following right now.
