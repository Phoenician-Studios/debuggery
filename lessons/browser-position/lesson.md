> The **`display`** property decides how an element takes part in the layout, for example as a block with a line to itself or as part of a line of text. The **`position`** property can then move the element away from its place in that layout.

Both have defaults that you don't see in your own CSS. When an element ignores its width, or ends up in a corner of the window instead of the corner of its card, one of these defaults is the reason.

## Block, inline and inline-block

Every element gets a `display` from the browser. A `<div>` or a `<p>` is `block`, and a `<span>` or an `<a>` is `inline`.

A wildlife park wants a green dot next to the words "Open now" on its page. The dot is an empty `<span>` with a size and a color:

```html park.html
<p><span class="dot"></span> Open now</p>
```

```css park.css
.dot {
  width: 12px;
  height: 12px;
  background: green;
}
```

```ts hidden
import { open, width } from '../page';

await open([width('Width of the dot', '.dot')]);
```

```output
Open the page
  Width of the dot: 0 pixels
```

There is no dot, because an inline element ignores `width` and `height`. It's as wide as its content, and this one has none. As an `inline-block`, it stays in the line and has a size of its own:

```diff park.css
 .dot {
+  display: inline-block;
   width: 12px;
```

```output
Open the page
  Width of the dot: 12 pixels
```

| Value            | On a line with others | Width by itself      | `width` and `height`                                |
| ---------------- | --------------------- | -------------------- | --------------------------------------------------- |
| **inline**       | Yes                   | Its content          | Ignored, except on replaced elements such as images |
| **inline-block** | Yes                   | Its content          | Used                                                |
| **block**        | No                    | All that's available | Used                                                |

To hide an element, you have three properties to choose from, and they differ in who can still reach it. `display: none` takes it out of the layout and hides it from screen readers as well. `visibility: hidden` also hides it from everyone, but keeps its space empty. `opacity: 0` only makes it invisible: people can still click it, move the focus to it, and hear it read aloud.

## What a position is measured from

Every element starts as `static`, which means that it's where the layout puts it. The other values use `top`, `right`, `bottom` and `left`, and each measures them from something else:

| Value        | Measured from                                                                    | Keeps its space |
| ------------ | -------------------------------------------------------------------------------- | --------------- |
| **relative** | Its own normal place                                                             | Yes             |
| **absolute** | The closest ancestor that is positioned, or else the first screenful of the page | No              |
| **fixed**    | The window, so it stays there when you scroll                                    | No              |
| **sticky**   | The edge of the closest ancestor that scrolls, once it gets there                | Yes             |

**Positioned** means any value except `static`, and an **ancestor** is the element's parent, that parent's parent, and so on. The park shows each animal on a card, and a new one gets a badge in the corner of its card:

```html animals.html
<article class="card">
  <span class="badge">New</span>
  Lynx
</article>
```

```css animals.css
body {
  margin: 0;
}

.card {
  margin: 100px;
}

.badge {
  position: absolute;
  top: 0;
  left: 0;
}
```

```ts hidden
import { open, place } from '../page';

await open([place('Card', '.card'), place('Badge', '.badge')]);
```

```output
Open the page
  Card: 100 pixels from the left, 100 pixels from the top
  Badge: 0 pixels from the left, 0 pixels from the top
```

The badge is in the corner of the page, because none of its ancestors is positioned. What an element is measured from is called its **containing block**, and `position: relative` makes the card the one for its badge:

```diff animals.css
 .card {
+  position: relative;
   margin: 100px;
 }
```

```output
Open the page
  Card: 100 pixels from the left, 100 pixels from the top
  Badge: 100 pixels from the left, 100 pixels from the top
```

You'll often see `position: relative` without any distance, as here. The card itself stays where it is, and what's inside can be measured from it.

If an `absolute` element has none of the four distances, it stays where it would have been, and the elements after it move up as if it weren't there.

Two more things can change what a position is measured from, and both tend to appear long after the CSS was written:

- An ancestor with a `transform` or a `filter` becomes the containing block of the `absolute` and `fixed` elements inside it. A fixed header inside such an element scrolls away with the page.
- `sticky` only works inside the closest ancestor that scrolls, and any ancestor with `overflow: hidden` counts as one. If you only want to cut off what sticks out, `overflow: clip` does that without this effect. A sticky element also never leaves its own parent, so it scrolls away when the parent ends.

## Centering

The park shows a message in the middle of the page while it's closed:

```html closed.html
<main class="page">
  <p class="message">We open at 9 a.m.</p>
</main>
```

```css closed.css
body,
.message {
  margin: 0;
}

.page {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 400px;
}

.message {
  width: 200px;
  height: 100px;
}
```

```ts hidden
import { open, place } from '../page';

await open([place('Message', '.message')], 600);
```

```output
Open the page in a window 600 pixels wide
  Message: 200 pixels from the left, 150 pixels from the top
```

There are 200 pixels on both sides of the message, and 150 above and below it. In a flex container, `justify-content` works along the direction of the items, which is called the **main axis**, and `align-items` works across it, on the **cross axis**. With `flex-direction: column`, the two change places on the screen, which is why centering sometimes seems to work in the wrong direction.

A grid needs one property for both directions:

```diff closed.css
 .page {
-  display: flex;
-  justify-content: center;
-  align-items: center;
+  display: grid;
+  place-items: center;
   height: 400px;
 }
```

```output
Open the page in a window 600 pixels wide
  Message: 200 pixels from the left, 150 pixels from the top
```

For an element that lies on top of others, such as a spinner over a photo, use `position: absolute` with `inset: 0` and `margin: auto`, and give it a size. `inset` sets all four distances at once, and the margins share the space that's left.

If a block only has to be centered from left to right, `margin: 0 auto` and a width are enough. `text-align: center` is for the text and the inline elements inside a block, and doesn't move the block itself.

## Explain it

Answer out loud before you open the points: **what are the values of `position`, and what is each one measured from?**

<details>
<summary>What a good answer covers</summary>

- `static` is the default: the element is where the layout puts it, and `top` or `left` do nothing.
- `relative` moves it from its normal place, and its space stays reserved. It's also what a child with `absolute` is measured from.
- `absolute` leaves the layout, and is measured from the closest positioned ancestor, its containing block.
- `fixed` is measured from the window, unless an ancestor has a `transform` or a `filter`.
- `sticky` scrolls normally until it's at its distance from the edge of the ancestor that scrolls. It stays there while its own parent is visible.

</details>
