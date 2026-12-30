> **Semantic HTML** is markup that uses each element for its meaning: a `<button>` for something people press, a `<nav>` for navigation, an `<h1>` for the main heading. The browser gives such elements their behavior and passes their meaning on to other programs.

One of those programs is a screen reader, which reads a page aloud for people who can't see it. It needs every element's **role** (what it is), its **name** (what it's called) and its **state** (such as checked or disabled). The browser fills these in for semantic elements. With elements that only look right, a page can seem finished and still be unusable for somebody without a mouse or without sight.

The examples in this Track show what's inside the `<body>`. If an example has a stylesheet or a script, the page loads it.

## What a button does for you

On the site of a wildlife park, people book a visit by pressing a `<div>` that's styled to look like a button:

```html booking.html
<div class="book">Book a visit</div>
```

```ts booking.ts
const book = document.querySelector('.book');

book?.addEventListener('click', () => console.log('booked'));
```

```ts hidden
import { focus, forScreenReader, open } from '../page';

const page = await open([forScreenReader, focus]);
await page.press('Tab');
await page.press('Enter');
await page.click('Book a visit');
```

```output
Open the page
  For a screen reader: text "Book a visit"
  Focus: nothing
Press Tab
  (nothing happens)
Press Enter
  (nothing happens)
Click "Book a visit"
  Console: booked
```

With a mouse, it works. The **focus** decides which element gets what you type, and people without a mouse move it with Tab. It never reaches the `<div>`, so they can't book. Somebody with a screen reader hears the words and doesn't learn that they can be pressed. A `<button>` repairs both:

```diff booking.html
-<div class="book">Book a visit</div>
+<button class="book" type="button">Book a visit</button>
```

```output
Open the page
  For a screen reader: button "Book a visit"
  Focus: nothing
Press Tab
  Focus: button "Book a visit"
Press Enter
  Console: booked
Click "Book a visit"
  Console: booked
```

You could give the `<div>` a `tabindex`, a `role` and listeners for Enter and Space. You'd be writing again what the browser already has, including the details, such as what happens when the button is disabled.

The `type="button"` matters inside a form. Without it, a `<button>` submits the form when somebody presses it.

The same idea applies to the rest of a page. An `<a href>` goes somewhere, and a `<button>` does something. People with a screen reader also jump from heading to heading, and to areas such as `<nav>` and `<main>`. Choose the level of a heading by the structure of the page, and change its size with CSS.

## Everything needs a name

Under the booking is a form for the park's newsletter. It has a checkbox, and a small button that closes the form:

```html newsletter.html
<form>
  <input type="checkbox" id="offers" />
  <span>Send me offers too</span>
  <button type="button">×</button>
</form>
```

```ts hidden
import { forScreenReader, open } from '../page';

const page = await open([forScreenReader]);
await page.click('Send me offers too');
```

```output
Open the page
  For a screen reader:
    checkbox without a name
    text "Send me offers too"
    button "×"
Click "Send me offers too"
  (nothing happens)
```

The checkbox has no name, because nothing connects it to the words next to it. For the same reason, a click on those words does nothing. The name of the button is a multiplication sign. A `<label>` connects the words with the field, and `aria-label` gives the button a name that can be read aloud:

```diff newsletter.html
   <input type="checkbox" id="offers" />
-  <span>Send me offers too</span>
-  <button type="button">×</button>
+  <label for="offers">Send me offers too</label>
+  <button type="button" aria-label="Close">×</button>
 </form>
```

```output
Open the page
  For a screen reader:
    checkbox "Send me offers too"
    button "Close"
Click "Send me offers too"
  For a screen reader:
    checkbox "Send me offers too", checked
    button "Close"
```

The label also makes the area to click larger, which helps everyone on a phone. A placeholder doesn't replace it. Browsers use the placeholder as the name when there's nothing better, but it disappears as soon as somebody types.

An image gets its name from `alt`. If it's only decoration, write `alt=""`, and screen readers skip it.

## Where the focus goes

By default, Tab follows the order of the elements in the HTML, wherever CSS puts them on the screen. `tabindex="0"` adds an element to that order. With `tabindex="-1"`, your code can focus an element that Tab skips. Avoid higher numbers, because they jump ahead of everything else on the page.

A dialog needs more care. The focus has to move into it when it opens, it can't reach the page behind the dialog while that's open, and it has to return to where it was afterward. A `<dialog>` does all of that when you open it with `showModal()`. Here it asks before a visit is canceled:

```html visit.html
<button class="cancel" type="button">Cancel the visit</button>

<dialog aria-label="Cancel this visit?">
  <button class="keep" type="button">Keep it</button>
</dialog>
```

```ts visit.ts
const dialog = document.querySelector('dialog');

document.querySelector('.cancel')?.addEventListener('click', () => dialog?.showModal());
document.querySelector('.keep')?.addEventListener('click', () => dialog?.close());
```

```ts hidden
import { focus, open } from '../page';

const page = await open([focus]);
await page.click('Cancel the visit');
await page.press('Escape');
```

```output
Open the page
  Focus: nothing
Click "Cancel the visit"
  Focus: button "Keep it"
Press Escape
  Focus: button "Cancel the visit"
```

The Escape key closed the dialog without any code for it, and the focus went back to the button that opened it.

Browsers draw an outline around the element that has the focus. If your design needs another one, replace it with something just as visible. Without it, people who use the keyboard can't tell where they are.

## When you need ARIA

**ARIA** is a set of attributes, such as `role` and `aria-expanded`, that change what the browser tells a screen reader. They change nothing else: with `role="button"`, a `<div>` is announced as a button and still can't be reached with Tab. That's why the first rule of ARIA is to use an HTML element that already does the job, if there is one.

You need it for what HTML has no element for, such as tabs, and for states that only your code knows. `aria-expanded` on the button that opens a menu says whether that menu is open.

## Explain it

Answer out loud before you open the points: **why use a `<button>` instead of a `<div>` with a click listener?**

<details>
<summary>What a good answer covers</summary>

- A button can be reached with Tab, and works with Enter and Space. A `<div>` with a listener only reacts to a mouse or a finger.
- The browser tells a screen reader its role, name and state. A `<div>` is only text.
- `role="button"` changes what is announced. You'd still have to add the focus and the keys yourself.
- The same idea applies to links, headings, labels and dialogs: the right element comes with its behavior.
- ARIA is for what HTML can't express. Its first rule is to prefer an HTML element.

</details>
