> The **box model** is how CSS works out the size of an element. Most elements are a rectangle made of its content, then padding, then a border, with a margin that keeps others away.

## What width means

By default, `width` is only the width of the content. The padding and the border come on top.

```ts
document.body.innerHTML = '<div id="box"></div>';
const box = document.querySelector<HTMLElement>('#box');

for (const boxSizing of ['content-box', 'border-box']) {
  if (!box) break;
  box.style.cssText = `width: 200px; padding: 20px; border: 5px solid; box-sizing: ${boxSizing}`;
  console.log(`${boxSizing}: ${box.offsetWidth} pixels wide`);
}
```

```output
content-box: 250 pixels wide
border-box: 200 pixels wide
```

With `border-box`, the width you write is the width you get. That's why most projects set it for every element.

The margin is outside the box, and has a surprise of its own. When one block is above another, their vertical margins **collapse**: a bottom margin of 20 pixels and a top margin of 30 leave a space of 30, not 50. The top margin of a first child collapses with its parent's too, so it moves the parent down and leaves no space inside it. Padding on the parent prevents that. The margins of flex and grid items never collapse.

## One direction or two

**Flexbox** (`display: flex`) places items along one direction, a row or a column. **Grid** (`display: grid`) places them in rows and columns at the same time.

You see the difference when items wrap. Here are three cards in 500 pixels, each at least 200 wide and allowed to grow.

```ts
function widths(name: string, container: string, item: string) {
  document.body.innerHTML = `
    <div style="width: 500px; ${container}">${`<div style="${item}">Card</div>`.repeat(3)}</div>`;
  const cards = [...document.querySelectorAll<HTMLElement>('div > div')];
  console.log(`${name}: ${cards.map((card) => card.offsetWidth).join(', ')}`);
}

widths('flexbox', 'display: flex; flex-wrap: wrap', 'flex: 1 1 200px');
widths('grid', 'display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr))', '');
```

```output
flexbox: 250, 250, 500
grid: 250, 250, 250
```

`flex: 1 1 200px` is short for three things: grow if there's space left (1), shrink if there isn't enough (1), and start from 200 pixels.

Two cards fit in a row. Flexbox shares out the space in each row by itself, so the last card fills the whole second row. In a grid, the columns belong to the container, and the last card stays in its column.

| Use         | When                                                                | For example                                    |
| ----------- | ------------------------------------------------------------------- | ---------------------------------------------- |
| **Flexbox** | The items decide how much space they need, in one direction         | A toolbar, a row of tags, an icon next to text |
| **Grid**    | Things have to line up in both directions, or the container decides | A gallery, a form, the areas of a page         |

They work together: a grid for the page, and flexbox inside its parts. It isn't about size. If you set widths on flex items so that they line up with the row above, you wanted a grid.

## The item that won't shrink

`flex: 1` is short for `1 1 0%`: start from nothing, and grow to fill the space that's left. But a flex item doesn't get narrower than its content by default, because its `min-width` is `auto`. One long word can push a page wider than the screen.

```ts
document.body.innerHTML = `
  <div style="display: flex; width: 300px">
    <nav style="flex: none; width: 100px"></nav>
    <main style="flex: 1">${'long'.repeat(40)}</main>
  </div>`;
const main = document.querySelector('main');

console.log('fits by default:', main?.offsetWidth === 200);
main?.style.setProperty('min-width', '0');
console.log('fits with min-width: 0:', main?.offsetWidth === 200);
```

```output
fits by default: false
fits with min-width: 0: true
```

The word still sticks out of the `<main>`, but the layout holds. Two other fixes work without `min-width`: `overflow-wrap: anywhere` breaks the word, and `overflow: auto` lets it scroll. A grid column of `1fr` has the same problem, and `minmax(0, 1fr)` solves it.

## Explain it

Answer out loud before you open the points: **when do you use flexbox, and when do you use grid?**

<details>
<summary>What a good answer covers</summary>

- Flexbox lays out one direction, a row or a column. Grid lays out rows and columns together.
- In flexbox, items start from the size of their content, and share what's left. In a grid, the container defines the columns and the items go into them.
- When items wrap, each flexbox row shares out its space by itself, so rows don't line up. Grid columns do.
- They're often used together: a grid for the page, and flexbox for a toolbar inside it.
- Items in both can refuse to shrink below their content. `min-width: 0` or `minmax(0, 1fr)` allows it.

</details>
