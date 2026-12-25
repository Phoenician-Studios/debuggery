> The **CSS box model** describes every element on a page as a rectangular box with four parts: the content, the padding around it, the border, and the margin that separates it from other boxes.

When a layout breaks, an element is usually wider than you expected, or it refuses to get narrower. If you know how the browser arrives at a size, you can explain the number and change what causes it.

## What width includes

A wildlife park shows each of its animals on a card. The design calls for cards that are 200 pixels wide, with some padding and a border:

```html animals.html
<article class="card">Lynx</article>
```

```css animals.css
.card {
  width: 200px;
  padding: 20px;
  border: 5px solid teal;
}
```

```ts hidden
import { open, width } from '../page';

await open([width('Width of the card', '.card')]);
```

```output
Open the page
  Width of the card: 250 pixels
```

By default, `width` only sets the width of the content. The padding and the border on both sides are added to it, so this card takes up 200 + 40 + 10 pixels. With `box-sizing: border-box`, the `width` includes them:

```diff animals.css
 .card {
+  box-sizing: border-box;
   width: 200px;
```

```output
Open the page
  Width of the card: 200 pixels
```

Most projects set this once for every element, so that a width in the CSS is the width in the design.

The margin is outside the box, and `width` never includes it. Vertical margins also have a behavior of their own. When one block follows another, their margins **collapse** into the larger of the two: a bottom margin of 20 pixels above a top margin of 30 leaves 30 pixels between the blocks, not 50. The top margin of a first child collapses with that of its parent in the same way, which moves the whole parent down. Padding on the parent keeps the two margins apart, and the margins of flex and grid items never collapse.

## Flexbox or grid

**Flexbox** (`display: flex`) arranges items in one direction, as a row or as a column. **Grid** (`display: grid`) arranges them in rows and columns at the same time.

The difference shows once the items need more than one row. The park wants cards that are at least 200 pixels wide and that share the space left over:

```html park.html
<main class="animals">
  <article class="card">Lynx</article>
  <article class="card">Otter</article>
  <article class="card">Crane</article>
</main>
```

```css park.css
body {
  margin: 0;
}

.animals {
  display: flex;
  flex-wrap: wrap;
}

.card {
  flex: 1 1 200px;
}
```

```ts hidden
import { open, rows } from '../page';

const page = await open([rows('.card')], 500);
await page.resize(750);
```

```output
Open the page in a window 500 pixels wide
  Row 1: Lynx (250 pixels), Otter (250 pixels)
  Row 2: Crane (500 pixels)
Make the window 750 pixels wide
  Row 1: Lynx (250 pixels), Otter (250 pixels), Crane (250 pixels)
```

`flex: 1 1 200px` combines three settings: grow when there's space left (1), shrink when there isn't enough (1), and start from 200 pixels.

In the smaller window, only two cards fit next to each other. Flexbox divides the space of each row separately, so the third card gets a whole row to itself and is twice as wide as the others. In a grid, the columns belong to the container, and every item goes into one of them:

```diff park.css
 .animals {
-  display: flex;
-  flex-wrap: wrap;
+  display: grid;
+  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
 }
-
-.card {
-  flex: 1 1 200px;
-}
```

```output
Open the page in a window 500 pixels wide
  Row 1: Lynx (250 pixels), Otter (250 pixels)
  Row 2: Crane (250 pixels)
Make the window 750 pixels wide
  Row 1: Lynx (250 pixels), Otter (250 pixels), Crane (250 pixels)
```

`auto-fill` creates as many columns as fit. `minmax(200px, 1fr)` makes each of them at least 200 pixels wide and gives them equal shares of the rest. The number of columns follows the width of the window, without a media query. When there are fewer cards than columns, `auto-fill` leaves the last columns empty, and `auto-fit` gives their space to the cards.

| Use         | When                                                               | For example                                    |
| ----------- | ------------------------------------------------------------------ | ---------------------------------------------- |
| **Flexbox** | The items decide how much space they need, in one direction        | A toolbar, a row of tags, an icon next to text |
| **Grid**    | Items have to line up in both directions, or the container decides | A gallery, a form, the areas of a page         |

Most pages use both: a grid for the areas of the page, and flexbox for the toolbar inside one of them. When you find yourself giving flex items fixed widths so that they line up with the row above, switch to a grid.

## The item that won't shrink

The park's staff have pages with a menu on the left and the main part next to it. One of them shows a feeding schedule, a table that needs 800 pixels. It's inside a `<div>` that should scroll when there isn't enough room:

```html schedule.html
<div class="page">
  <nav class="menu">Animals</nav>
  <main class="main">
    <div class="scrolls">
      <table class="schedule">
        <tr>
          <td>Lynx, 7 a.m.</td>
        </tr>
      </table>
    </div>
  </main>
</div>
```

```css schedule.css
body {
  margin: 0;
}

.page {
  display: flex;
}

.menu {
  flex: none;
  width: 200px;
}

.main {
  flex: 1;
}

.scrolls {
  overflow-x: auto;
}

.schedule {
  width: 800px;
}
```

```ts hidden
import { open, pageWidth, width } from '../page';

await open([width('Width of the main part', '.main'), pageWidth], 600);
```

```output
Open the page in a window 600 pixels wide
  Width of the main part: 800 pixels
  Width of the whole page: 1000 pixels
```

Next to the menu, the window has room for 400 pixels. The main part takes 800 anyway, so the whole page scrolls sideways and the menu disappears with it.

`flex: 1` is short for `1 1 0%`: start from nothing, and grow into the space that's left. A flex item also has a `min-width` of `auto`, however, which keeps it from getting narrower than its content. Here, that content is the table. Setting `min-width` to 0 lets the main part shrink:

```diff schedule.css
 .main {
   flex: 1;
+  min-width: 0;
 }
```

```output
Open the page in a window 600 pixels wide
  Width of the main part: 400 pixels
  Width of the whole page: 600 pixels
```

The `<div>` is now narrower than the table inside it, so it scrolls and the rest of the page stays in place.

Large images, blocks of code and long links cause the same problem. In a grid, a column of `1fr` has the same minimum, and `minmax(0, 1fr)` removes it. If the content is a single long word, `overflow-wrap: anywhere` is another solution, because it allows the browser to break the word.

## Explain it

Answer out loud before you open the points: **when do you use flexbox, and when do you use grid?**

<details>
<summary>What a good answer covers</summary>

- Flexbox arranges items in one direction, a row or a column. Grid arranges them in rows and columns together.
- With flexbox, the items decide how much space they need and share what's left. With grid, the container defines the columns and the items go into them.
- When items wrap, flexbox divides the space of each row separately, so the rows don't line up. The columns of a grid do.
- Most pages use both: a grid for the areas of the page, and flexbox for a toolbar inside one.
- In both, an item doesn't get narrower than its content by default. `min-width: 0` or `minmax(0, 1fr)` allows it.

</details>
