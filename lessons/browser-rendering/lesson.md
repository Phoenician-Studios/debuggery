> The **critical rendering path** is the series of steps a browser takes to turn HTML, CSS and JavaScript into the first pixels on the screen.

Visitors notice every delay on that path, and the same steps run again whenever the page changes. When a page feels slow, the first question is which step takes the time, because each one has other causes and other solutions.

1. **Parse.** The HTML becomes a tree of elements, the DOM. The CSS becomes a tree of rules, the CSSOM.
2. **Style.** The browser works out which rules apply to each element. The result is the **render tree**, which holds only what is shown, so nothing with `display: none`.
3. **Layout**, also called reflow. It calculates the size and place of every box.
4. **Paint.** It fills in the text, colors, borders and shadows.
5. **Composite.** It puts the painted layers on top of each other.

After a change, only the steps that are affected run again. A new `width` needs layout, paint and composite. A new `color` skips the layout. `transform` and `opacity` can skip the paint too, if the element is on a layer of its own. The browser gives it one during a CSS animation or transition, which is why animations of these two stay smooth.

## What holds up the first pixels

**CSS is render-blocking.** The browser shows nothing until the stylesheets in the `<head>` have arrived, because visitors would otherwise see an unstyled page for a moment. A stylesheet for something else, such as `media="print"`, doesn't hold it up. Scripts wait for the stylesheets before them too, since they might ask for a style, so a slow stylesheet delays both.

**A plain script blocks the parser.** It could change the page, so the browser stops reading the HTML until the script has been downloaded and has run. In this page of a wildlife park, that causes a bug as well as a delay. This time, the example shows the whole file, because the script is in the `<head>`:

```html tickets.html
<!doctype html>
<html lang="en">
  <head>
    <title>Tickets</title>
    <script src="tickets.js"></script>
  </head>
  <body>
    <p class="tickets">Looking for tickets</p>
  </body>
</html>
```

```ts tickets.ts
const tickets = document.querySelector('.tickets');

if (tickets) tickets.textContent = '12 tickets left for today';
```

```ts hidden
import { open, words } from '../page';

await open([words('Page', '.tickets')]);
```

```output
Open the page
  Page: Looking for tickets
```

The script runs before the browser has read the `<body>`, so the paragraph doesn't exist yet and `querySelector` finds nothing. With `defer`, the browser downloads the script while it goes on reading, and runs it when the whole page is there:

```diff tickets.html
     <title>Tickets</title>
-    <script src="tickets.js"></script>
+    <script src="tickets.js" defer></script>
   </head>
```

```output
Open the page
  Page: 12 tickets left for today
```

There are four ways to load a script:

| Script                       | While it downloads | When it runs                                       |
| ---------------------------- | ------------------ | -------------------------------------------------- |
| `<script src>`               | The parser waits   | Right away                                         |
| `<script src defer>`         | The parser goes on | After the HTML is parsed, in the order of the page |
| `<script src async>`         | The parser goes on | As soon as it's there, in any order                |
| `<script type="module" src>` | The parser goes on | Like `defer`                                       |

Use `defer` or modules for your own code, and `async` for a script that nothing else depends on, such as one that counts visits. An `async` script still stops the parser while it runs. Deferred and module scripts run just before the `DOMContentLoaded` event, which waits for them.

## Layout when you didn't ask for it

The browser doesn't calculate the layout after every line of your code. It collects the changes and does the work once, before it draws the next frame. But if your code changes something and then asks for a size, the browser has to calculate the layout right away, or the answer would be wrong. That's called a **forced layout**.

The park has a page with 100 cards. Each of them shows one line of its text, and a button if there's more to read:

```html animals.html
<article>
  <p class="text">The lynx hunts at dusk and sleeps through most of the day.</p>
  <button type="button" hidden>Read more</button>
</article>
```

```css animals.css
.text {
  width: 200px;
  height: 20px;
  line-height: 20px;
  overflow: hidden;
}
```

```ts animals.ts
const isCutOff = (text: Element) => text.scrollHeight > text.clientHeight;

export function showButtons() {
  for (const text of document.querySelectorAll('.text')) {
    if (isCutOff(text)) text.nextElementSibling?.removeAttribute('hidden');
  }
}
```

```ts hidden
import { noteLayouts, open } from '../page';
import { showButtons } from './animals';

document.body.innerHTML = document.body.innerHTML.repeat(100);
const page = await open([
  () => `Buttons: ${document.querySelectorAll('button:not([hidden])').length}`,
]);
await page.step('Call showButtons()', () => noteLayouts(showButtons));
```

```output
Open the page
  Buttons: 0
Call showButtons()
  Layouts: 100
  Buttons: 100
```

Every button that appears changes the page, and the next card asks for a height. So the browser calculates the layout again for each card. Doing this in a loop is called **layout thrashing**. Ask all the questions first, and make the changes afterwards:

```diff animals.ts
 export function showButtons() {
-  for (const text of document.querySelectorAll('.text')) {
-    if (isCutOff(text)) text.nextElementSibling?.removeAttribute('hidden');
-  }
+  const cutOff = [...document.querySelectorAll('.text')].filter(isCutOff);
+  for (const text of cutOff) text.nextElementSibling?.removeAttribute('hidden');
 }
```

```output
Open the page
  Buttons: 0
Call showButtons()
  Layouts: 1
  Buttons: 100
```

The visitor sees the same page, and the browser did the work once. With 2,000 cards, one measurement took about 2,100 milliseconds for the first version and 40 for the second. A screen that refreshes 60 times a second leaves about 16 milliseconds for each frame. `offsetWidth`, `getBoundingClientRect()` and `scrollTop` force a layout in the same way, if something on the page has changed since the last one.

## How to say that a page is slow

Google's **Core Web Vitals** are three numbers that describe what a visitor notices. A page does well if at least 75% of its visits meet each of the three limits, counted separately for phones and computers.

| Metric                              | What it measures                                                                      | Good           |
| ----------------------------------- | ------------------------------------------------------------------------------------- | -------------- |
| **Largest Contentful Paint** (LCP)  | When the biggest image or block of text in the window appears                         | 2.5 s or less  |
| **Interaction to Next Paint** (INP) | How long the slowest click, tap or key press of the visit takes to show on the screen | 200 ms or less |
| **Cumulative Layout Shift** (CLS)   | How much things jump around without the visitor doing anything                        | 0.1 or less    |

Each one points to different causes:

- **LCP**: a slow server, CSS or scripts that hold up the page, or a large image. Compress the image, don't load that one lazily, and send less before it.
- **INP**: JavaScript that keeps the main thread busy, so the browser can't draw. Do less, split long work into parts, or move it to a worker. The [event loop](/#/lessons/event-loop) explains why.
- **CLS**: images, ads or fonts that arrive late and push the text down. Give images a `width` and a `height`, so that their space is reserved.

Measure before you change anything. The Performance panel in the browser's developer tools shows which step takes the time. Your own computer is probably faster than your visitors' phones, so slow it down there with CPU throttling, or look at measurements from real visits.

## Explain it

Answer out loud before you open the points: **what happens between receiving the HTML and seeing the page, and what can slow it down?**

<details>
<summary>What a good answer covers</summary>

- The browser parses HTML into the DOM and CSS into the CSSOM, and combines them into the render tree. Then it calculates the layout, paints, and puts the layers together.
- Stylesheets hold up the first pixels. A plain script stops the parser, and `defer` or `async` prevents that.
- Later changes run only some steps again. Sizes need a new layout, and an animation of `transform` or `opacity` needs the least.
- Reading a size right after changing a style forces a layout. In a loop, do all the reads first and then the writes.
- LCP, INP and CLS say what's slow for visitors: loading, reacting, or jumping around.

</details>
