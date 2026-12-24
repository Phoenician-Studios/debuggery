> The **critical rendering path** is the series of steps a browser takes to turn HTML, CSS and JavaScript into the first pixels on the screen.

1. **Parse.** The HTML becomes a tree of elements, the DOM. The CSS becomes a tree of rules, the CSSOM.
2. **Style.** The browser works out which rules apply to each element. The result is the **render tree**, which holds only what is shown, so nothing with `display: none`.
3. **Layout**, also called reflow. It calculates the size and place of every box.
4. **Paint.** It fills in the text, colors, borders and shadows.
5. **Composite.** It puts the painted layers on top of each other.

When something changes later, only the steps that are affected run again. A new `width` needs layout, paint and composite. A new `color` skips the layout. `transform` and `opacity` can skip the paint too, if the element is on a layer of its own. The browser gives it one during a CSS animation or transition, which is why those stay smooth.

## What holds up the first pixels

**CSS is render-blocking.** The browser shows nothing until the stylesheets in the `<head>` have arrived, because an unstyled page would flash first. A stylesheet for something else, such as `media="print"`, doesn't hold it up. Scripts wait for the stylesheets before them too, since they might ask for a style. So slow CSS costs time twice.

**A plain script blocks the parser.** It could change the page, so the browser stops reading the HTML until the script has been downloaded and has run. Meanwhile it only looks ahead for files that it can start to download. Two attributes prevent that:

| Script                       | While it downloads | When it runs                                       |
| ---------------------------- | ------------------ | -------------------------------------------------- |
| `<script src>`               | The parser waits   | Right away                                         |
| `<script src defer>`         | The parser goes on | After the HTML is parsed, in the order of the page |
| `<script src async>`         | The parser goes on | As soon as it's there, in any order                |
| `<script type="module" src>` | The parser goes on | Like `defer`                                       |

An `async` script still stops the parser while it runs. Deferred and module scripts run just before the `DOMContentLoaded` event, which waits for them. A module with `async` behaves like any other `async` script.

Use `defer` for your own code, and `async` for a script that nothing else depends on, such as one that counts visits.

## Layout when you didn't ask for it

The browser doesn't calculate a layout after every line of your code. It collects the changes and does the work once, before it draws the next frame.

```ts
document.body.innerHTML = '<div style="width: 50px">Hello</div>';
const box = document.querySelector('div');

await new Promise<void>((done) => {
  const observer = new ResizeObserver(([entry]) => {
    console.log('the browser saw a width of', entry?.contentRect.width);
    done();
  });
  if (box) observer.observe(box);
  for (const width of [100, 200, 300]) box?.style.setProperty('width', `${width}px`);
});
```

```output
the browser saw a width of 300
```

Three changes, one layout. But if you ask for a size in between, the browser has to calculate the layout at once, or the answer would be wrong.

```ts
document.body.innerHTML = '<div></div>'.repeat(3);
const boxes = [...document.querySelectorAll('div')];
const widths = () => boxes.map((box) => box.offsetWidth).join(', ');
for (const box of boxes) box.style.height = '20px';
const first = boxes[0]?.offsetTop ?? 0;

// A read after every write: a new layout each time.
for (const box of boxes) box.style.width = `${100 + box.offsetTop - first}px`;
console.log(widths());

// Start again with equal widths.
for (const box of boxes) box.style.width = '';

// All reads first, then all writes: one layout is enough.
const tops = boxes.map((box) => box.offsetTop);
for (const [index, box] of boxes.entries()) {
  box.style.width = `${100 + (tops[index] ?? 0) - first}px`;
}
console.log(widths());
```

```output
100, 120, 140
100, 120, 140
```

The result is the same, but the first loop costs a layout per box. With 100 boxes, Chromium calculated 100 layouts for the first loop and one for the second. That's a **forced layout**, and doing it over and over in a loop is **layout thrashing**. `offsetWidth`, `getBoundingClientRect()` and `scrollTop` all cause it if something on the page has changed since the last layout. With 2,000 boxes, one measurement took 741 milliseconds for the first loop and 5 for the second. A screen that refreshes 60 times a second leaves about 16 milliseconds for each frame.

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

Measure before you change anything. The Performance panel in the browser's developer tools shows which step takes the time, and your own fast computer isn't what your visitors have.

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
