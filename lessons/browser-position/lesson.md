> The **`display`** property decides how an element takes part in the layout, for example as a block with a line to itself or as part of a line of text. The **`position`** property can then move it away from that place.

## Block, inline and inline-block

Every element has a `display` from the browser. A `<div>` or `<p>` is `block`, and a `<span>` or `<a>` is `inline`.

```ts
document.body.innerHTML = '<div style="width: 400px"><span id="box"></span></div>';
const box = document.querySelector<HTMLElement>('#box');

for (const display of ['inline', 'inline-block', 'block']) {
  if (!box) break;
  box.style.cssText = `display: ${display}`;
  const widthByItself = box.offsetWidth;
  box.style.width = '150px';
  console.log(`${display}: ${widthByItself}, with a width of 150: ${box.offsetWidth}`);
}
```

```output
inline: 0, with a width of 150: 0
inline-block: 0, with a width of 150: 150
block: 400, with a width of 150: 150
```

The box is empty, so its content is 0 wide.

| Value            | On a line with others | Width by itself      | `width` and `height` |
| ---------------- | --------------------- | -------------------- | -------------------- |
| **inline**       | Yes                   | Its content          | Ignored              |
| **inline-block** | Yes                   | Its content          | Used                 |
| **block**        | No                    | All that's available | Used                 |

`display: none` takes an element out of the layout, and hides it from screen readers as well. `visibility: hidden` also hides it from both, but keeps its space empty.

## What a position is measured from

Every element starts as `static`: it's where the layout puts it. The other values use `top`, `right`, `bottom` and `left`, each measured from something else.

| Value        | Measured from                                             | Keeps its space |
| ------------ | --------------------------------------------------------- | --------------- |
| **relative** | Its own normal place                                      | Yes             |
| **absolute** | The closest parent that is positioned, or else the page   | No              |
| **fixed**    | The window, so it stays there when you scroll             | No              |
| **sticky**   | Its normal place, until it would scroll past the distance | Yes             |

**Positioned** means any value except `static`. That's why you often see `position: relative` with nothing else on a parent: it's there for a child to be measured from.

```ts
document.body.style.margin = '0';
document.body.innerHTML = `
  <div id="card" style="margin: 100px; width: 200px; height: 80px">
    <span id="badge" style="position: absolute; top: 0; left: 0">New</span>
  </div>`;
const card = document.querySelector<HTMLElement>('#card');
const badge = document.querySelector('#badge');
const place = () => `${badge?.getBoundingClientRect().left} from the left`;

console.log('card is static:', place());
card?.style.setProperty('position', 'relative');
console.log('card is relative:', place());
```

```output
card is static: 0 from the left
card is relative: 100 from the left
```

Two things break these rules in real projects. A parent with a `transform` or a `filter` becomes what its `absolute` and `fixed` children are measured from, so a fixed header inside it scrolls away. And `sticky` only works inside the closest parent that scrolls, which includes any parent with `overflow: hidden`.

## Centering

```ts
const inner = 'width: 100px; height: 40px';
const ways = {
  flexbox: ['display: flex; justify-content: center; align-items: center', ''],
  grid: ['display: grid; place-items: center', ''],
  'absolute and inset': ['position: relative', 'position: absolute; inset: 0; margin: auto'],
};

for (const [name, [outer, extra]] of Object.entries(ways)) {
  document.body.innerHTML = `
    <div style="width: 300px; height: 200px; ${outer}"><p style="margin: 0; ${inner}; ${extra}"></p></div>`;
  const outside = document.querySelector('div')?.getBoundingClientRect();
  const inside = document.querySelector('p')?.getBoundingClientRect();
  if (outside && inside) {
    console.log(`${name}: ${inside.left - outside.left}, ${inside.top - outside.top}`);
  }
}
```

```output
flexbox: 100, 80
grid: 100, 80
absolute and inset: 100, 80
```

In a flexbox, `justify-content` works along the direction of the items, and `align-items` across it. With `flex-direction: column` the two change places on the screen.

If a block with a width only has to be centered from left to right, `margin: 0 auto` is enough. `text-align: center` centers text and inline elements inside a block, and not the block itself.

## Explain it

Answer out loud before you open the points: **what are the values of `position`, and what is each one measured from?**

<details>
<summary>What a good answer covers</summary>

- `static` is the default: the element is where the layout puts it, and `top` or `left` do nothing.
- `relative` moves it from its normal place, and its space stays reserved. It's also what a child with `absolute` is measured from.
- `absolute` leaves the layout, and is measured from the closest positioned parent.
- `fixed` is measured from the window, unless a parent has a `transform` or a `filter`.
- `sticky` scrolls normally until it reaches its distance, and then stays while its parent is visible.

</details>
