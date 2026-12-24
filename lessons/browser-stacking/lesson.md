> A **stacking context** is a group of elements that are layered among themselves first, and then placed on the page as one. A `z-index` only counts inside the stacking context it's in.

`z-index` decides which of two overlapping elements is in front. It only works on elements with a `position` other than `static`, and on the items of a flexbox or grid.

Without any `z-index`, an element covers what comes before it in the HTML. There's one exception: elements with a `position` are drawn in front of those without one, even if those come later.

## Why a high number isn't enough

A header has a menu with a `z-index` of 9999. A banner after the header has 2.

```ts
document.body.innerHTML = `
  <style>
    body { margin: 0 }
    header, #menu, #banner { position: absolute; width: 100px; height: 100px }
    header { z-index: 1 }
    #menu { z-index: 9999 }
    #banner { z-index: 2 }
  </style>
  <header><div id="menu"></div></header>
  <div id="banner"></div>`;
const header = document.querySelector('header');
const inFront = () => document.elementFromPoint(50, 50)?.id;

console.log('header has z-index 1:', inFront());
header?.style.setProperty('z-index', 'auto');
console.log('header has no z-index:', inFront());
header?.style.setProperty('opacity', '0.99');
console.log('header has an opacity:', inFront());
```

```output
header has z-index 1: banner
header has no z-index: menu
header has an opacity: banner
```

With a `z-index` of 1, the header is a stacking context. Its menu is in front of everything in the header, and 9999 means nothing outside it. The page only compares the header with the banner, and 1 is less than 2.

Without that `z-index`, the header is no stacking context. The menu and the banner are now compared directly, and 9999 wins.

## What starts one

The last line shows that it isn't only a `z-index`, with a `position` or on a flex or grid item. These do it too:

- `position: fixed` and `position: sticky`
- `opacity` below 1
- `transform`, `filter`, `backdrop-filter`, `perspective`, `clip-path` and `mask`, with any value except `none`
- `mix-blend-mode`, with any value except `normal`
- `will-change` for one of those properties
- `isolation: isolate`, which does nothing else

That's how an animation can break a menu nobody touched. Somebody adds a `transform` to a card, and everything inside is now stuck in the card's layer.

## Getting something to the front

Don't try higher numbers. Start at the element that's hidden, go up through its parents, and look for the one that starts a stacking context. Then you have three choices:

- **Raise that parent**, if all of it may be in front.
- **Move the element out of it**, for example to the end of `<body>`. In React, `createPortal` does that.
- **Use the top layer.** The browser draws a `<dialog>` opened with `showModal()`, and an open element with the `popover` attribute, above the whole page. No `z-index` can cover them.

If an element is cut off instead of covered, the cause is `overflow` on a parent, and none of this helps except the top layer.

It also works the other way: `isolation: isolate` on a component keeps the numbers inside it from getting mixed up with the rest of the page.

## Explain it

Answer out loud before you open the points: **why can an element with `z-index: 9999` still be behind another one?**

<details>
<summary>What a good answer covers</summary>

- A `z-index` is only compared inside its own stacking context.
- If a parent starts one that is further back, everything in it stays there, whatever its number.
- A `z-index` on a positioned element or a flex or grid item starts one, and so do `opacity`, `transform`, `filter` and `position: fixed`.
- The fix is to raise that parent, or to move the element out of it. A higher number doesn't help.
- A modal `<dialog>` and open popovers are in the top layer, above every `z-index`.

</details>
