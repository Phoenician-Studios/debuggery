> A **stacking context** is a group of elements that the browser layers among themselves and then places on the page as one. A `z-index` is only compared with others in the same stacking context.

When two elements overlap, `z-index` decides which one is in front. It works on elements with a `position` other than `static`, and on flex and grid items. Without it, elements with a `position` cover those without one, and otherwise the element that comes later in the HTML is in front.

## When 9999 isn't enough

The site of a wildlife park has a menu that opens under its header. Further down is a banner with today's feeding times, and an open menu has to cover it:

```html park.html
<header class="header">
  Wildlife park
  <nav class="menu">Animals, tickets, opening hours</nav>
</header>
<p class="banner">The otters are fed at 3 p.m.</p>
```

```css park.css
.header {
  position: relative;
}

.menu {
  position: absolute;
  z-index: 9999;
  width: 200px;
  height: 200px;
  background: white;
}

.banner {
  position: relative;
  z-index: 2;
}
```

```ts hidden
import { inFront, open } from '../page';

await open([inFront({ name: 'menu', selector: '.menu' }, { name: 'banner', selector: '.banner' })]);
```

```output
Open the page
  In front: menu
```

The menu covers the banner, as it should. Months later, a new design gives the header a blurred background:

```diff park.css
 .header {
   position: relative;
+  backdrop-filter: blur(8px);
 }
```

```output
Open the page
  In front: banner
```

Nobody changed the menu or the banner. The new property makes the header a stacking context, so the menu is now layered inside the header, and its 9999 has no meaning outside it. What the browser compares with the banner is the header as a whole. It has no `z-index`, which counts as 0 here, and the banner has 2.

A higher number on the menu would change nothing. The header is what has to come forward, together with everything in it:

```diff park.css
 .header {
   position: relative;
+  z-index: 3;
   backdrop-filter: blur(8px);
 }
```

```output
Open the page
  In front: menu
```

## What starts a stacking context

An element with a `z-index` starts one if it also has a `position` other than `static`, or if it's a flex or grid item. Several other properties do it too:

- `position: fixed` and `position: sticky`
- `opacity` below 1
- `transform`, `filter`, `backdrop-filter`, `perspective`, `clip-path` and `mask`, with any value except `none`
- `mix-blend-mode`, with any value except `normal`
- `will-change` for one of those properties
- `isolation: isolate`, which exists for this purpose and has no other effect

These often get added for an effect or an animation, by somebody who isn't thinking about layers. A card that moves up a little under the mouse gets a `transform`, for example, and a menu inside the card then opens behind the next one.

## Getting an element to the front

Start at the element that's hidden, go up through its ancestors, which are its parent, that parent's parent and so on, and look for the one that starts a stacking context. In Microsoft Edge, the developer tools have a **3D View** whose Z-index tab can show only the stacking contexts of a page. You then have three choices:

- **Raise that ancestor**, if all of it may be in front. That's what the header needed.
- **Move the element out of it**, for example to the end of `<body>`. In React, `createPortal` does that.
- **Use the top layer.** The browser draws a `<dialog>` opened with `showModal()`, and an open element with the `popover` attribute, above the rest of the page, whatever `z-index` that has.

An element that's cut off instead of covered has another cause, which is `overflow` on one of its ancestors. Raising an ancestor doesn't help there, but the other two choices do.

In a component of your own, `isolation: isolate` on the outer element keeps the numbers inside it from competing with those of the page around it.

## Explain it

Answer out loud before you open the points: **why can an element with `z-index: 9999` still be behind another one?**

<details>
<summary>What a good answer covers</summary>

- A `z-index` is only compared inside its own stacking context.
- If an ancestor starts one that is further back, everything in it stays there, whatever its number.
- A `z-index` on a positioned element or on a flex or grid item starts one, and so do `opacity`, `transform`, `filter` and `position: fixed`.
- The solution is to raise that ancestor, or to move the element out of it. A higher number on the element doesn't help.
- A modal `<dialog>` and open popovers are in the top layer, above every `z-index`.

</details>
