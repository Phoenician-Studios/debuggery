> A **Map** is a collection that stores values under unique keys of any type. A **Set** is a collection of unique values. Both find an entry without looking through all the others, in constant time on average.

A lot of interview answers come down to remembering what you've already seen. JavaScript gives you two containers made for that.

A `Set` answers "have I seen this?". A `Map` answers "what did I store under this key?".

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

`visits.get(page)` is `undefined` for a page that isn't there yet, and `?? 0` turns that into a starting count. You'll write that line often.

## Why not search the array?

`array.includes(x)` looks at one item after another until it finds a match. Inside a loop, that makes the work grow with the square of the list: 10,000 items can mean 50 million comparisons. `set.has(x)` takes about the same time however much the Set holds.

## Why not use an object?

An object works as a lookup when you choose the keys. When the keys come from outside, two things go wrong. Objects inherit from `Object.prototype`, so some keys seem to be there already:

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

And every key turns into a string, so `1` and `'1'` are the same key. A Map keeps them apart, and will take an object as a key too.

```ts
const seats = new Map<number | string, string>();
seats.set(1, 'Ana').set('1', 'Bo');
console.log(seats.size);
```

```output
2
```

## Keys are compared by identity

Two objects that look the same are different keys, because each is its own object.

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

When you need to look something up by its contents, build a string from the parts that matter and use that as the key.

A Map and a Set both remember the order things were added, so looping over one gives you the first item first.

## Explain it

Answer out loud before you open the points: **when do you use a `Map`, and when a plain object?**

<details>
<summary>What a good answer covers</summary>

- A `Map` for a collection whose keys come from data. It takes any type as a key and knows its `size`.
- An object for a fixed set of known properties, such as a user with a name and an email.
- An object inherits from `Object.prototype`, so names such as `constructor` seem to be there already.
- An object turns its keys into strings, so `1` and `'1'` are the same.
- A `Map` compares objects by identity. Two that look the same are two keys.

</details>
