> A **vector** is an ordered list of numbers, and a **matrix** is a grid of them. Search engines and AI models turn text into vectors, so that a program can compare what two pieces of text mean.

Suppose somebody types "get my money back" into the search field of a help center. The right page is called "Refund policy" and contains none of those words, so a search that compares words won't find it. A search that compares meanings does, and it needs only multiplication and addition once each piece of text is a list of numbers. The same two operations move the points of a 3D game and make up most of the work in a language model.

## Meaning as a list of numbers

A vector that stands for the meaning of a piece of text is called an **embedding**. It comes from a model, and it has hundreds or thousands of numbers that nobody can read one by one. The ones here are made up and have three, which say how much the text is about money, delivery and accounts.

To compare two vectors, multiply the numbers at the same index and add up the results. This is the **dot product**, and it's large when both vectors have high numbers at the same indexes:

```ts
function dot(a: number[], b: number[]): number {
  return a.reduce((sum, value, index) => sum + value * (b[index] ?? 0), 0);
}

const question = [9, 1, 2];
const refundPolicy = [8, 2, 1];
const trackParcel = [1, 9, 1];

console.log('Question and "Refund policy":', dot(question, refundPolicy));
console.log('Question and "Track a parcel":', dot(question, trackParcel));
```

```output
Question and "Refund policy": 76
Question and "Track a parcel": 20
```

The question is mostly about money, and so is the refund page.

## Direction matters more than length

The dot product has a weakness. A long page about everything can have high numbers at every index, and it would win every search. To compare only what the pages are about, imagine each vector as an arrow. Dividing the dot product by the lengths of both arrows leaves a number that depends only on the angle between them. It's called **cosine similarity**, and it's 1 when the arrows point in the same direction and 0 when they're at a right angle:

```ts
const dot = (a: number[], b: number[]) =>
  a.reduce((sum, value, index) => sum + value * (b[index] ?? 0), 0);
const length = (a: number[]) => Math.sqrt(dot(a, a));
const similarity = (a: number[], b: number[]) => dot(a, b) / (length(a) * length(b));

const question = [9, 1, 2];
const pages = [
  { title: 'Refund policy', vector: [8, 2, 1] },
  { title: 'Track a parcel', vector: [1, 9, 1] },
  { title: 'Everything about us', vector: [20, 20, 20] },
];

const results = pages
  .map(({ title, vector }) => ({
    title,
    product: dot(question, vector),
    cosine: similarity(question, vector),
  }))
  .toSorted((a, b) => b.cosine - a.cosine);

for (const { title, product, cosine } of results) {
  console.log(`${title}: cosine similarity ${cosine.toFixed(2)}, dot product ${product}`);
}
```

```output
Refund policy: cosine similarity 0.99, dot product 76
Everything about us: cosine similarity 0.75, dot product 240
Track a parcel: cosine similarity 0.24, dot product 20
```

The results are sorted by cosine similarity, and the refund page comes first. By dot product, "Everything about us" would. Many models return vectors that all have the length 1, and then the two give the same order.

This compares the question with every page, which is fine for thousands of them. With millions, a **vector database** uses an index that skips most of the pages. It answers much faster, and accepts that it sometimes misses a good match.

## Matrices change vectors

A matrix turns one vector into another. Each of its rows produces one number of the result, which is the dot product of that row and the vector. Here the vector is a point in a drawing, 3 to the right and 1 up:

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

console.log('Point:', [3, 1]);
console.log('Twice as large:', apply(double, [3, 1]));
console.log('After a quarter turn:', apply(quarterTurn, [3, 1]));
```

```output
Point: [ 3, 1 ]
Twice as large: [ 6, 2 ]
After a quarter turn: [ -1, 3 ]
```

Apply the same matrix to every point, and the whole drawing gets larger or turns. CSS transforms and 3D games work this way.

## Combining two steps

A game often has to turn an object and then stretch it, for thousands of points. You can combine the two matrices into one first, so that every point needs a single step. This is **matrix multiplication**, and each number in the result is again a dot product, of a row in the second step and a column in the first:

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

const turnThenStretch = combine(stretch, quarterTurn);
const stretchThenTurn = combine(quarterTurn, stretch);

console.log('Turn, then stretch:', apply(turnThenStretch, [3, 1]));
console.log('Stretch, then turn:', apply(stretchThenTurn, [3, 1]));
```

```output
Turn, then stretch: [ -2, 3 ]
Stretch, then turn: [ -1, 6 ]
```

The two results are different points, so the order matters. This surprises people in CSS too, where `rotate(90deg) scaleX(2)` and `scaleX(2) rotate(90deg)` don't look the same.

A language model spends most of its time on such multiplications, with matrices that hold billions of numbers in total. Graphics cards are fast at this because each number of the result can be calculated independently of the others.

**Try it:** in the second example, add a page called "Payment methods" with a vector that you make up. Can you get it above the refund page?
