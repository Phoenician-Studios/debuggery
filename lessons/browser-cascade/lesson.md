> The **cascade** is the algorithm that decides which value a CSS property gets when several rules set it for the same element.

It compares the rules step by step, and stops at the first step where one of them wins:

1. **Origin and importance.** Your styles win over the browser's own. `!important` wins over normal rules.
2. **Inline styles.** A `style` attribute wins over any selector.
3. **Layers.** Rules outside a `@layer` win over rules inside one, and a later layer wins over an earlier one.
4. **Specificity.** The more specific selector wins.
5. **Order.** The rule that comes last wins.

## Specificity

**Specificity** is three counts, compared from left to right:

- ids, such as `#top`
- classes, attributes and pseudo-classes, such as `.link`, `[href]` and `:hover`
- elements and pseudo-elements, such as `a` and `::before`

So `.menu .link` is (0, 2, 0) and `#top a` is (1, 0, 1). The counts aren't added up. One id wins over any number of classes.

```ts
document.body.innerHTML = '<nav id="top" class="menu"><a class="link">Home</a></nav>';
const style = document.createElement('style');
document.head.append(style);

function winner(name: string, css: string) {
  style.textContent = css;
  const link = document.querySelector('a');
  const isRed = link && getComputedStyle(link).color === 'rgb(255, 0, 0)';
  console.log(`${name}: ${isRed ? 'red' : 'blue'}`);
}

winner('same specificity', '.link { color: red } .link { color: blue }');
winner('two classes, one class', '.menu .link { color: red } .link { color: blue }');
winner('an id, four classes', '#top a { color: red } .menu .link.link.link { color: blue }');
winner('a layer, no layer', '@layer base { #top a { color: red } } .link { color: blue }');
winner('inherited, set', '#top { color: red !important } a { color: blue }');
```

```output
same specificity: blue
two classes, one class: red
an id, four classes: red
a layer, no layer: blue
inherited, set: blue
```

The last line isn't about specificity. The rule on `#top` doesn't match the link. The link would only **inherit** its color, and an inherited value loses to any rule that matches the element itself, even `* { color: blue }`.

Text properties such as `color`, `font-size` and `line-height` are inherited. Properties of the box, such as `margin`, `border` and `width`, aren't.

## When your rule loses

The browser's developer tools show every rule that matches an element, with the losing values crossed out. Look there before you change anything.

Adding `!important` usually works, and makes the next change harder: in practice, only another `!important` beats it. An extra id has the same problem.

Two habits keep it simple:

- **Write selectors with a single class.** Then the order decides, and you can see the order.
- **Put styles that should be easy to override in a layer**, such as a reset or a library. Then a single class of yours wins over them, whatever their selectors look like.

`:where()` helps as well. Whatever you put inside it counts as (0, 0, 0). `:is()`, `:not()` and `:has()` count as the most specific selector inside them.

Two surprises:

- With `!important`, the first and third step work the other way round. An important rule in the first layer wins over the later ones, and over those outside a layer.
- While an animation runs, its values win over your normal rules, inline styles included. They lose to `!important`.

## Explain it

Answer out loud before you open the points: **how does the browser decide which CSS rule wins?**

<details>
<summary>What a good answer covers</summary>

- Importance and origin come first, then inline styles, layers, specificity, and last the order in the code.
- Specificity counts ids, then classes, attributes and pseudo-classes, then elements. It's compared from left to right, so ten classes don't beat an id.
- An inherited value loses to any rule that matches the element itself.
- Rules outside a layer win over layered ones, which makes layers a good place for a library's styles.
- In practice, `!important` can only be beaten by another one, so find out why the rule loses first.

</details>
