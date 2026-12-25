> A **graph** is a set of **nodes** connected by **edges**. It describes anything made of relationships, such as people who know each other, pages that link to each other or tasks that depend on other tasks.

Interview questions rarely use the word "graph". They ask which tasks have to come first, whether two people are connected, or how many moves a game needs. Once you recognize the graph behind the question, there are two standard ways to walk through it, and they solve most of these problems. Listen for "depends on", "is connected to" and "can reach".

In code, a `Map` from each node to its neighbors is usually enough. This is called an **adjacency list**. Here's one for rumors, in which each person has a list of the people they tell:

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

These connections go one way. Ana tells Bo, and Bo doesn't tell Ana. That makes it a **directed** graph. In an **undirected** graph, every connection goes both ways, so you store it under both names.

## Walking through it

Who hears a rumor that starts with Ana? Keep a list of the people still to visit, and a Set of the people that you've already reached:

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

The loop also goes through the people who are added while it runs. The Set is what makes it stop. Cy tells Ana, and without the Set, the program would go round between the two forever. Eli isn't in the answer, because nobody tells Eli.

## Near first, or deep first

That loop always takes the person who has been waiting the longest, as a queue does. So it reaches everyone who is one step away, then everyone who is two steps away, and so on. This is called **breadth-first search**, or BFS. It finds the path with the fewest steps, as long as every step counts the same, so use it when a question says "shortest" or "fewest".

If you always take the newest one instead, as a stack does, you follow one path to its end before you try another. That's **depth-first search**, or DFS, and [recursion](/#/lessons/recursion) makes it short to write. This one visits the pages of a small website:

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

It went all the way to `post` before it looked at `shop`. Depth-first search suits questions about what has to come before what, and whether a path leads back to itself. Putting tasks in an order in which each one comes after everything it depends on is called a **topological sort**.

Both ways visit each node and each edge once. For V nodes and E edges, that's O(V + E).

## Finding a cycle

A **cycle** is a path that leads back to where it started. If tasks depend on each other in a cycle, none of them can ever start, so tools that run tasks have to find it.

Reaching a node twice doesn't prove that there's a cycle. Bo and Cy both tell Dee, and nothing goes round. In a directed graph, there's a cycle only if you come back to a node that you're _still in the middle of_. One Set of visited nodes can't tell you that. You also have to keep track of which nodes are on the path that you're following right now.

## Explain it

Answer out loud before you open the points: **when do you use breadth-first search, and when depth-first?**

<details>
<summary>What a good answer covers</summary>

- Breadth-first visits everything one step away, then two steps. It uses a queue.
- So it finds the path with the fewest steps, if every step counts the same.
- Depth-first follows one path to its end before it tries the next. It uses a stack, or recursion.
- It suits finding cycles and ordering tasks that depend on each other.
- Both visit each node and each edge once, O(V + E), and both need to remember what they've visited.

</details>
