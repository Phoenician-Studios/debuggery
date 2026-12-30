> A **Map** is a collection that stores values under unique keys of any type. A **Set** is a collection of unique values. Both find an entry without looking through all the others, in constant time on average.

Many problems come down to remembering what you've already seen: which visitors are new, which word appears most often, whether two lists have something in common. People often search an array for that, and it works well until the list gets long. `array.includes(x)` looks at one item after another, so if you call it inside a loop, 10,000 items can mean 50 million comparisons. A Map or a Set takes about the same time however much it holds.

A `Set` answers "have I seen this?", and a `Map` answers "what did I store under this key?". A website uses both, to remember which pages somebody has visited and to count the visits to each page:

```ts
const visited = new Set(['home', 'about']);
visited.add('home');
console.log(visited.size, visited.has('about'), visited.has('blog'));

const visits = new Map<string, number>();
for (const page of ['home', 'blog', 'home']) {
  visits.set(page, (visits.get(page) ?? 0) + 1);
}
console.log(visits);
```

```output
2 true false
Map(2) { 'home' => 2, 'blog' => 1 }
```

Adding "home" a second time changed nothing, because a Set holds each value once. In the loop, `visits.get(page)` is `undefined` for a page that isn't there yet, and `?? 0` turns that into a starting count. You'll write that line often.

A Map and a Set both keep their **insertion order**, so a loop over one gives you the entries in the order in which they were added.

## Why not use an object?

An object also stores values under names, and it works well when you know the names in advance, such as a user with a name and an email. When the keys come from data, two things go wrong.

First, objects inherit from `Object.prototype`, so some keys seem to be there already. If you store ages under names that visitors choose, somebody will one day be called "constructor" or "toString":

```ts
const ages: Record<string, number> = {};
console.log(ages['nobody'], typeof ages['toString']);

const safeAges = new Map<string, number>();
console.log(safeAges.get('toString'));
```

```output
undefined function
undefined
```

Second, an object converts every key except a symbol to a string, so `1` and `'1'` are the same key. A Map keeps them apart, and it also accepts an object as a key:

```ts
const seats = new Map<number | string, string>();
seats.set(1, 'Ana').set('1', 'Bo');
console.log(seats.size);
```

```output
2
```

A Map also knows its `size`, while with an object you'd have to count the keys.

## Keys are compared by identity

For a Map or a Set, two objects that look the same are different keys, because each of them is an object of its own. In a game with a board, this program remembers the cell in row 1 and column 2, and then asks for it with an object that has the same values:

```ts
const cells = new Set<unknown>();
cells.add({ row: 1, col: 2 });
console.log(cells.has({ row: 1, col: 2 }));

const byText = new Set<string>();
byText.add('1,2');
console.log(byText.has(`${1},${2}`));
```

```output
false
true
```

When you need to look something up by its contents, build a string from the parts that matter, and use that as the key. Choose a separator that can't appear in the parts themselves, so that two different cells never give the same string.

## Explain it

Answer out loud before you open the points: **when do you use a `Map`, and when a plain object?**

<details>
<summary>What a good answer covers</summary>

- A `Map` for a collection whose keys come from data. It takes any type as a key and knows its `size`.
- An object for a fixed set of known properties, such as a user with a name and an email.
- An object inherits from `Object.prototype`, so names such as `constructor` seem to be there already.
- An object converts its keys to strings, apart from symbols, so `1` and `'1'` are the same.
- A `Map` compares objects by identity. Two that look the same are two keys.

</details>
