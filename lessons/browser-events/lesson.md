> A **DOM event** is a signal that something happened on the page, such as a click or a key press. The browser sends it to one element, and the elements around that one can hear it as well.

You register a function for an event with `addEventListener`, and the browser calls that function, the **listener**, with an object that describes what happened. An event doesn't stay with one element, however. The same click can reach two listeners, or miss the one you're looking at because another part of the page stopped it.

## Down, then up

An event travels through the page in three phases:

1. **Capturing**: from the window down to the element that was clicked.
2. **Target**: at that element itself.
3. **Bubbling**: from there back up to the window.

A listener hears the event on the way up, unless you pass `{ capture: true }`. The menu of a wildlife park has three listeners, so you can follow a click on its button:

```html menu.html
<nav>
  <button type="button">Tickets</button>
</nav>
```

```ts menu.ts
const nav = document.querySelector('nav');
const button = document.querySelector('button');

nav?.addEventListener('click', () => console.log('nav, on the way down'), { capture: true });
nav?.addEventListener('click', () => console.log('nav, on the way up'));
button?.addEventListener('click', () => console.log('button'));
```

```ts hidden
import { open } from '../page';

const page = await open([]);
await page.click('Tickets');
```

```output
Open the page
Click "Tickets"
  Console: nav, on the way down
  Console: button
  Console: nav, on the way up
```

Two properties of the event are easy to mix up. `event.target` is the element where the event started, and `event.currentTarget` is the element whose listener is running now. In both listeners on the `<nav>`, the target is the button and the current target is the `<nav>`.

## One listener for a whole list

Visitors of the park's site can put together a list of favorite animals. Each animal has a button that removes it, and more animals can be added:

```html favorites.html
<ul class="favorites">
  <li><span class="name">Lynx</span> <button type="button">Remove lynx</button></li>
  <li><span class="name">Otter</span> <button type="button">Remove otter</button></li>
</ul>
<button class="add" type="button">Add crane</button>
```

```ts favorites.ts
const favorites = document.querySelector('.favorites');

favorites?.querySelectorAll('button').forEach((button) => {
  button.addEventListener('click', () => button.closest('li')?.remove());
});

document.querySelector('.add')?.addEventListener('click', () => {
  favorites?.insertAdjacentHTML(
    'beforeend',
    '<li><span class="name">Crane</span> <button type="button">Remove crane</button></li>',
  );
});
```

```ts hidden
import { open, words } from '../page';

const page = await open([words('Favorites', '.name')]);
await page.click('Remove lynx');
await page.click('Add crane');
await page.click('Remove crane');
```

```output
Open the page
  Favorites: Lynx, Otter
Click "Remove lynx"
  Favorites: Otter
Click "Add crane"
  Favorites: Otter, Crane
Click "Remove crane"
  (nothing happens)
```

The crane can't be removed, because its button didn't exist when the loop added the listeners. You could add one to every new button, and then each place in the code that adds an animal has to remember it. A click bubbles, however, so the list itself can listen for all of its buttons. That's called **event delegation**:

```diff favorites.ts
-favorites?.querySelectorAll('button').forEach((button) => {
-  button.addEventListener('click', () => button.closest('li')?.remove());
+favorites?.addEventListener('click', (event) => {
+  if (!(event.target instanceof Element)) return;
+  event.target.closest('button')?.closest('li')?.remove();
 });
```

```output
Open the page
  Favorites: Lynx, Otter
Click "Remove lynx"
  Favorites: Otter
Click "Add crane"
  Favorites: Otter, Crane
Click "Remove crane"
  Favorites: Otter
```

The target is the innermost element, so with an icon inside the button, a click on it has the icon as its target. `closest` starts at the target and goes up until it finds a button. For a click next to the button, it finds none, and nothing is removed.

`insertAdjacentHTML` is safe here because the HTML is fixed. Never use it with something that a visitor typed, for the reason that [Cross-site scripting](/#/lessons/browser-xss) explains.

React delegates for you. It listens at the root of your app for most events and then calls your `onClick` functions, so a listener for each row costs next to nothing there.

## Stopping the browser

Many events have a **default action**, which is what the browser does by itself: it follows a link, submits a form or checks a box. `preventDefault()` cancels that. The park's page handles the form for its newsletter in code, so that visitors stay on the page:

```html newsletter.html
<form>
  <label>Email <input name="email" type="email" required /></label>
  <button>Subscribe</button>
</form>
<p class="message" role="status"></p>
```

```ts newsletter.ts
const form = document.querySelector('form');
const message = document.querySelector('.message');

form?.addEventListener('submit', (event) => {
  event.preventDefault();
  const email = new FormData(form).get('email');
  if (message) message.textContent = `Thank you! We'll write to ${email}.`;
});
```

```ts hidden
import { open, typed, words } from '../page';

const page = await open([typed('Email', 'input'), words('Message', '.message')]);
await page.type('ada@example.com', 'Email');
await page.click('Subscribe');
```

```output
Open the page
  Email: ""
  Message: (empty)
Type "ada@example.com" into "Email"
  Email: "ada@example.com"
Click "Subscribe"
  Message: Thank you! We'll write to ada@example.com.
```

Without `preventDefault()`, the browser would submit the form as well and load the page again, and the message would be gone before anyone could read it. Listen for `submit` on the form instead of `click` on the button, because Enter in a field submits the form too.

## Stopping the event

`stopPropagation()` does something else: it keeps the event from traveling any further. The browser still does its default action. The trouble is that you can't see from there who else needs the event. The park counts how often each button is used, with one listener for the whole page. The button that switches to dark colors stops its own click:

```html colors.html
<button type="button">Tickets</button> <button class="dark" type="button">Dark colors</button>
```

```ts colors.ts
document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest('button');
  if (button) console.log(`counted "${button.textContent}"`);
});

document.querySelector('.dark')?.addEventListener('click', (event) => {
  event.stopPropagation();
  document.body.classList.toggle('dark-colors');
});
```

```ts hidden
import { open } from '../page';

const page = await open([
  () => `Colors: ${document.body.classList.contains('dark-colors') ? 'dark' : 'light'}`,
]);
await page.click('Tickets');
await page.click('Dark colors');
```

```output
Open the page
  Colors: light
Click "Tickets"
  Console: counted "Tickets"
Click "Dark colors"
  Colors: dark
```

The colors change, so the button seems fine, and the park concludes that nobody uses it. Without `stopPropagation()`, the click reaches the document as well:

```diff colors.ts
-document.querySelector('.dark')?.addEventListener('click', (event) => {
-  event.stopPropagation();
+document.querySelector('.dark')?.addEventListener('click', () => {
   document.body.classList.toggle('dark-colors');
 });
```

```output
Open the page
  Colors: light
Click "Tickets"
  Console: counted "Tickets"
Click "Dark colors"
  Console: counted "Dark colors"
  Colors: dark
```

Menus that close when you click outside them depend on such a listener too. When a parent should ignore some clicks, let the event through and check `event.target` in the parent's listener.

## Details that cause bugs

- **Not every event bubbles.** `focus`, `blur`, `mouseenter` and `mouseleave` don't. To delegate, listen for `focusin`, `focusout`, `mouseover` and `mouseout`, which do. `{ capture: true }` works as well, because these events only skip the way up.
- **Removing a listener needs the same function** and the same `capture` value. `removeEventListener` with a new arrow function removes nothing, because it's a different function. Keep a reference to the first one, or pass a `signal` when you add it and abort that.
- **Some listeners can't prevent anything.** For `touchstart`, `touchmove` and `wheel` on the window, the document, `<html>` or `<body>`, browsers assume `{ passive: true }`, so that scrolling doesn't have to wait for your code. `preventDefault()` has no effect there unless you pass `{ passive: false }`.

## Explain it

Answer out loud before you open the points: **what is event delegation, and why does it work?**

<details>
<summary>What a good answer covers</summary>

- It means putting one listener on a parent, instead of one on each child.
- It works because most events bubble: after the target, every element around it hears the event as well.
- `event.target` says where it started. `closest` finds the item, because the target can be an icon inside the button.
- It also covers children that are added later, and there are fewer listeners to add and remove.
- Events that don't bubble, such as `focus`, need `focusin` or a capturing listener. It also fails when a child calls `stopPropagation()`.

</details>
