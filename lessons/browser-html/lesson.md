> **Semantic HTML** means choosing elements for what their content is, such as `<button>`, `<nav>` or `<h1>`, and not for how they look. The browser passes that meaning on, for example to a screen reader.

A screen reader is a program that reads a page aloud, for people who can't see it. It gets every element's **role** (what it is), its **name** (what it's called) and its **state** (such as checked or disabled). With semantic elements, the browser fills those in.

## What a button does for you

These two can be styled to look the same.

```ts
document.body.innerHTML = '<div class="button">Save</div><button>Save</button>';

for (const element of document.querySelectorAll<HTMLElement>('div, button')) {
  element.focus();
  console.log(`${element.localName} takes the focus: ${document.activeElement === element}`);
}
```

```output
div takes the focus: false
button takes the focus: true
```

**Focus** decides which element gets what you type. Somebody without a mouse moves it with Tab, and can never reach the `<div>`. A `<button>` can be reached, reacts to Enter and Space as well as to a click, is announced as a button named “Save”, and can be disabled.

You could add `tabindex="0"`, `role="button"` and listeners for both keys to the `<div>`. That's more code, and easy to get wrong.

One thing to remember: inside a form, a `<button>` sends the form when it's clicked. For any other job, write `type="button"`.

The same goes for the rest of a page. `<a href>` goes somewhere, and `<button>` does something. People who use a screen reader jump from heading to heading, and to parts such as `<nav>` and `<main>`. So headings should follow the structure, and not the size you want.

## Everything needs a name

A form field gets its name from a `<label>`. It's connected by the field's `id`, or by putting the field inside the label.

```ts
document.body.innerHTML = `
  <label for="news">Send me news</label> <input type="checkbox" id="news">
  <input type="text" placeholder="Email">`;
const news = document.querySelector<HTMLInputElement>('#news');
const email = document.querySelector<HTMLInputElement>('[type=text]');

document.querySelector('label')?.click();
console.log('checked by clicking its label:', news?.checked);
console.log('labels of the email field:', email?.labels?.length);
```

```output
checked by clicking its label: true
labels of the email field: 0
```

A label also makes the area to click bigger. A placeholder doesn't replace it. Browsers use one as the name if there's nothing better, but it disappears as soon as somebody types.

- A button with only an icon needs a name in words: `<button aria-label="Close">×</button>`.
- An image gets one from `alt`. If it's only decoration, write `alt=""`, and it's skipped.

## Where the focus goes

Tab follows the order of the elements in the HTML, not where CSS puts them. `tabindex="0"` adds an element to that order. `tabindex="-1"` lets your code focus it but leaves it out. Avoid higher numbers, because they jump ahead of the whole page.

When a dialog opens, the focus has to move into it, stay there, and return afterwards. `<dialog>` does all three if you open it with `showModal()`.

```ts
document.body.innerHTML = `
  <button id="open">Delete photo</button>
  <dialog aria-label="Delete this photo?"><button id="cancel">Cancel</button></dialog>`;
const opener = document.querySelector<HTMLElement>('#open');
const dialog = document.querySelector('dialog');
const focused = () => document.activeElement?.id;

opener?.focus();
dialog?.showModal();
console.log('open:', focused());
opener?.focus();
console.log('still inside:', focused());
dialog?.close();
console.log('closed:', focused());
```

```output
open: cancel
still inside: cancel
closed: open
```

Never remove the outline around the focused element without putting something as visible in its place. Without it, nobody can tell where they are.

## When you need ARIA

**ARIA** is a set of attributes, such as `role` and `aria-expanded`, that change what a screen reader is told. They change nothing else: `role="button"` on a `<div>` adds no focus and no keys. That's why its first rule is to use an HTML element that already does the job, if there is one.

It's needed for what HTML has no element for, such as tabs, and for states: `aria-expanded` on the button that opens a menu.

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
