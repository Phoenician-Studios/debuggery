> A **vector** is an ordered list of numbers, and a **matrix** is a grid of them. Search engines and AI models turn text into vectors, so that a program can compare what two texts mean.

Someone types "get my money back" into your help center. The right page is called "Refund policy", and it doesn't contain any of those words. A search that compares letters won't find it. A search that compares meanings can, because it turns every text into a list of numbers first.

## Meaning as a list of numbers

A list of numbers like that is a vector. Real ones have hundreds of numbers and come from a model. These are made up by hand, with one number each for how much a text is about money, delivery and accounts.

To compare two vectors, multiply the numbers that are in the same place and add up the results. That's the dot product. It's large when both are high in the same places.

```ts
function dot(a: number[], b: number[]): number {
  return a.reduce((sum, value, index) => sum + value * (b[index] ?? 0), 0);
}
const question = [9, 1, 2];
console.log(dot(question, [8, 2, 1]));
console.log(dot(question, [1, 9, 1]));
```

```output
76
20
```

The first page is mostly about money, like the question. The second is about delivery.

## Direction matters more than length

A long page might get high numbers for everything and win every search. You want to compare what the texts are about, whatever their length. Picture each vector as an arrow: divide the dot product by the lengths of both arrows, and only the angle between them is left. This is called cosine similarity. It's 1 when they point the same way and 0 when they have nothing in common.

```ts
const dot = (a: number[], b: number[]) =>
  a.reduce((sum, value, index) => sum + value * (b[index] ?? 0), 0);
const length = (a: number[]) => Math.sqrt(dot(a, a));
const similarity = (a: number[], b: number[]) => dot(a, b) / (length(a) * length(b));

const pages = [
  { title: 'Refund policy', vector: [8, 2, 1] },
  { title: 'Track a parcel', vector: [1, 9, 1] },
  { title: 'Everything about us', vector: [20, 20, 20] },
];
const question = [9, 1, 2];
const results = pages
  .map(({ title, vector }) => ({
    title,
    dot: dot(question, vector),
    similarity: similarity(question, vector).toFixed(2),
  }))
  .toSorted((a, b) => Number(b.similarity) - Number(a.similarity));
for (const result of results) console.log(result);
```

```output
{ title: 'Refund policy', dot: 76, similarity: '0.99' }
{ title: 'Everything about us', dot: 240, similarity: '0.75' }
{ title: 'Track a parcel', dot: 20, similarity: '0.24' }
```

By dot product alone, the long page would win. By similarity, the refund page does. Comparing a question with every page is one pass over all of them. With millions of pages, vector databases use an index that skips most of them and accepts that it might miss one.

## Matrices change vectors

A matrix is a grid of numbers that turns one vector into another. Each row makes one number of the result, by taking the dot product with the vector you put in.

```ts
const dot = (a: number[], b: number[]) =>
  a.reduce((sum, value, index) => sum + value * (b[index] ?? 0), 0);
const apply = (matrix: number[][], vector: number[]) => matrix.map((row) => dot(row, vector));

const double = [
  [2, 0],
  [0, 2],
];
const quarterTurn = [
  [0, -1],
  [1, 0],
];
console.log(apply(double, [3, 1]));
console.log(apply(quarterTurn, [3, 1]));
```

```output
[ 6, 2 ]
[ -1, 3 ]
```

The first makes a drawing twice as big. The second turns it a quarter of the way round. CSS transforms and 3D games do this to every point on the screen.

## Doing two things at once

Turning and then doubling takes two matrices. You can combine them into one first, so each point needs only one step.

```ts
const dot = (a: number[], b: number[]) =>
  a.reduce((sum, value, index) => sum + value * (b[index] ?? 0), 0);
const apply = (matrix: number[][], vector: number[]) => matrix.map((row) => dot(row, vector));
const column = (matrix: number[][], index: number) => matrix.map((row) => row[index] ?? 0);
const combine = (second: number[][], first: number[][]) =>
  second.map((row) => (first[0] ?? []).map((_, index) => dot(row, column(first, index))));

const stretch = [
  [2, 0],
  [0, 1],
];
const quarterTurn = [
  [0, -1],
  [1, 0],
];
console.log(apply(combine(stretch, quarterTurn), [3, 1]));
console.log(apply(combine(quarterTurn, stretch), [3, 1]));
```

```output
[ -2, 3 ]
[ -1, 6 ]
```

The order matters. Turning and then stretching gives a different point from stretching and then turning, which is also why the order of the functions in a CSS `transform` matters.

Language models are largely made of this. They multiply vectors by matrices with billions of numbers, over and over, and graphics cards are fast at it because every row can be worked out at the same time.

**Try it:** add a page called "Payment methods" with a vector you make up. Can you get it to rank above the refund page?
