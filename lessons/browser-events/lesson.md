> A **DOM event** is a signal that something happened on the page, such as a click or a key press. It's sent to one element, and the elements around that one can hear it too.

`addEventListener` registers a function, called a listener, for one type of event on one element. The browser calls it with an object that describes what happened.

## Down, then up

An event travels through the page in three phases:

1. **Capturing**: from the window down to the element that was clicked.
2. **Target**: at that element itself.
3. **Bubbling**: from there back up to the window.

A listener hears the event on the way up, unless you pass `{ capture: true }`.

```ts
document.body.innerHTML = '<nav><button>Menu</button></nav>';
const nav = document.querySelector('nav');
const button = document.querySelector('button');

nav?.addEventListener('click', () => console.log('nav, on the way down'), { capture: true });
nav?.addEventListener('click', () => console.log('nav, on the way up'));
button?.addEventListener('click', () => console.log('button'));

button?.click();
```

```output
nav, on the way down
button
nav, on the way up
```

Two properties are easy to mix up. `event.target` is the element where the event started. `event.currentTarget` is the element whose listener is running now. In the listeners on `nav`, the target is the button and the current target is `nav`.

## One listener for a whole list

Because a click bubbles, a parent can listen for all of its children. That's called **event delegation**.

```ts
document.body.innerHTML = '<ul></ul>';
const list = document.querySelector('ul');

list?.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest('button');
  if (!button) return;
  console.log(`target: ${event.target.localName}, remove ${button.value}`);
});

// Added after the listener.
list?.insertAdjacentHTML('beforeend', '<li><button value="7">Remove <b>now</b></button></li>');

list?.querySelector('button')?.click();
list?.querySelector('b')?.click();
list?.querySelector('li')?.click();
```

```output
target: button, remove 7
target: b, remove 7
```

The row was added later, and its button works. With a listener on each button, you'd have to add one for every new row.

The target is the innermost element, so a click on the word in bold doesn't have the button as its target. `closest` looks from the target upward until it finds a button. For the click beside the button it finds none, and the listener does nothing.

React does this for you. It listens at the root of the app for most events and then calls your `onClick` functions, so you don't need delegation there for speed.

## Stopping the browser, or stopping the event

Many events have a **default action**, which is what the browser does by itself: follow a link, send a form, check a box. `preventDefault()` cancels that. `stopPropagation()` keeps the event from traveling further. Neither does the other's job.

```ts
document.body.innerHTML = '<div><input type="checkbox"></div>';
const box = document.querySelector('input');
const wrapper = document.querySelector('div');
wrapper?.addEventListener('click', () => console.log('  the wrapper heard it'));

function clickWith(name: string, listener: (event: Event) => void) {
  if (!box) return;
  box.checked = false;
  box.addEventListener('click', listener, { once: true });
  console.log(name);
  box.click();
  console.log(`  checked: ${box.checked}`);
}

clickWith('preventDefault', (event) => event.preventDefault());
clickWith('stopPropagation', (event) => event.stopPropagation());
```

```output
preventDefault
  the wrapper heard it
  checked: false
stopPropagation
  checked: true
```

Be careful with `stopPropagation()`. Code further up may rely on hearing every click, such as a menu that closes when you click outside it. It's usually better to let the event through, and have the parent check `event.target`.

## What surprises people

- **Not every event bubbles.** `focus`, `blur`, `mouseenter` and `mouseleave` don't. To delegate, listen for `focusin`, `focusout`, `mouseover` and `mouseout`, which do. Listening with `{ capture: true }` works as well, because only the way up is skipped.
- **Removing needs the same function**, and the same `capture` value. `removeEventListener` with a new arrow function removes nothing, because it's a different function. Keep a reference to the first one, or pass a `signal` and abort it.
- **Some listeners can't prevent anything.** For `touchstart`, `touchmove` and `wheel` on the window, the document, `<html>` or `<body>`, browsers assume `{ passive: true }`, so that scrolling doesn't have to wait for your code. `preventDefault()` does nothing there unless you pass `{ passive: false }`.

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
