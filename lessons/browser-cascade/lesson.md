> The **cascade** is the algorithm that decides which value a CSS property gets when several rules set it for the same element.

On a real page, your rules meet those of the browser, a library and other people on your team. When a change has no effect, a different rule has won, and the cascade tells you which one and why. Without it, people try stronger selectors and `!important` until the change shows, and the next person has to be stronger still.

The browser compares the rules in this order, and stops at the first step that has a winner:

1. **Origin and importance.** Your styles win over the browser's own. `!important` wins over normal rules.
2. **Inline styles.** A `style` attribute wins over any selector.
3. **Layers.** Rules outside a `@layer` win over rules inside one, and a later layer wins over an earlier one.
4. **Specificity.** The more specific selector wins.
5. **Order.** The rule that comes last wins.

## Specificity

A wildlife park has a menu with gray links. "Tickets" should stand out, so somebody adds a rule for it at the end of the stylesheet:

```html park.html
<nav class="menu">
  <a class="link" href="/animals">Animals</a>
  <a class="link highlight" href="/tickets">Tickets</a>
</nav>
```

```css park.css
.menu .link {
  color: gray;
}

.highlight {
  color: teal;
}
```

```ts hidden
import { color, open } from '../page';

await open([color('Color of "Tickets"', '[href="/tickets"]', ['gray', 'teal', 'crimson'])]);
```

```output
Open the page
  Color of "Tickets": gray
```

The new rule comes last and still loses, because the browser compares the specificity before the order. **Specificity** is three counts:

- ids, such as `#top`
- classes, attributes and pseudo-classes, such as `.link`, `[href]` and `:hover`
- elements and pseudo-elements, such as `a` and `::before`

`.menu .link` has two classes, which is written as (0, 2, 0). `.highlight` is (0, 1, 0). The counts are compared from left to right and never added up, so a single id, (1, 0, 0), wins over any number of classes.

You could give the new rule a second class as well. It's better to make the old one simpler, because every rule that comes after it would need the same trick:

```diff park.css
-.menu .link {
+.link {
   color: gray;
 }
```

```output
Open the page
  Color of "Tickets": teal
```

Both rules now have one class, so the order decides, and the order is something you can see in the file.

## Inherited values

Some properties pass from an element to what's inside it. Text properties such as `color`, `font-size` and `line-height` are **inherited**. Properties of the box, such as `margin`, `border` and `width`, aren't.

An inherited value is only used when no rule sets the property on the element itself. That's why `color` on the `<nav>` wouldn't change its links: the browser's own stylesheet has a rule for links, and any rule that matches the link, however weak, wins over a value from its parent. Set the color on the links instead, or write `a { color: inherit }`.

## Layers for what should be easy to override

Libraries are harder, because you can't simplify their selectors. The park uses one that styles links through an id:

```html tickets.html
<div id="library-menu">
  <a class="highlight" href="/tickets">Tickets</a>
</div>
```

```css tickets.css
#library-menu a {
  color: gray;
}

.highlight {
  color: teal;
}
```

```ts hidden
import { color, open } from '../page';

await open([color('Color of "Tickets"', '[href="/tickets"]', ['gray', 'teal'])]);
```

```output
Open the page
  Color of "Tickets": gray
```

A class can't win against an id. In a **layer**, the library's rules lose to every rule outside it, whatever their selectors look like, because the browser compares layers before the specificity:

```diff tickets.css
-#library-menu a {
-  color: gray;
-}
+@layer library {
+  #library-menu a {
+    color: gray;
+  }
+}

 .highlight {
```

```output
Open the page
  Color of "Tickets": teal
```

For a library in a file of its own, `@import url('library.css') layer(library);` does the same. A layer is also a good place for a reset, and for the default styles of your own project.

## When your rule loses

Start with the developer tools of the browser. They show every rule that matches an element, with the values that lost crossed out, so you see the winner and don't have to guess.

`!important` would make your rule win in most cases, but in practice, only another `!important` beats it. An extra id leads to the same contest. Find out why the rule loses, and use these to keep the next change easy:

- **Write selectors with a single class,** so that the order decides.
- **Put a library or a reset in a layer,** so that one class of yours is enough.
- **Use `:where()` for defaults.** Whatever you put inside it counts as (0, 0, 0). `:is()`, `:not()` and `:has()` count as the most specific selector inside them.

Two details explain results that seem to break these rules. With `!important`, the layers work the other way around: an important rule in the first layer wins over the later ones, and over those outside a layer. And while an animation runs, its values win over all normal rules, inline styles included, but lose to `!important`.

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
