> A **form action** is a function that you pass to a `<form>`. When someone submits the form, React calls it with a `FormData` object, which holds the value of every field that has a `name`.

Sending a form takes a moment, and that moment is where forms go wrong. People click twice, the server turns the values down, or the connection drops, and whatever they typed is gone. A good form says what's happening, sends one request, and keeps the text when there's a problem.

The browser already remembers what's typed, so many forms don't need state for every field. What you do need is the result of the last submission and whether another one is in progress, and `useActionState` keeps track of both.

In a chat app, a team chooses a name for its workspace, and every name can be used once. The action gets the previous state and the form, and returns the next state. `reserveName` asks the server for the name and returns `false` when it's taken:

```tsx createWorkspace.ts
import { reserveName } from './api';

interface FormState {
  message: string;
  name?: string;
}

export async function createWorkspace(_previous: FormState, form: FormData): Promise<FormState> {
  const name = String(form.get('name'));
  const isReserved = await reserveName(name);
  return isReserved ? { message: `${name} is ready` } : { message: `${name} is taken`, name };
}
```

```tsx NewWorkspace.tsx
import { useActionState } from 'react';
import { createWorkspace } from './createWorkspace';

export function NewWorkspace() {
  const [state, submit, isSending] = useActionState(createWorkspace, { message: '' });

  return (
    <form action={submit}>
      <label>
        Name <input name="name" defaultValue={state.name} required />
      </label>
      <button disabled={isSending}>Create</button>
      <p role="status">{state.message}</p>
    </form>
  );
}
```

```tsx hidden api.ts
import { sent } from '../page';

export function reserveName(name: string): Promise<boolean> {
  sent(`POST /workspaces, name: ${name}`);
  return new Promise((resolve) => setTimeout(() => resolve(name !== 'Falcon'), 200));
}
```

```tsx hidden
import { open } from '../page';
import { NewWorkspace } from './NewWorkspace';

const page = await open(<NewWorkspace />);
await page.type('Falcon', 'Name');
await page.click('Create');
await page.wait(200);
await page.type('Heron', 'Name');
await page.click('Create');
await page.wait(200);
```

```output
Open the page
  Page: Name "" [Create]
Type "Falcon" into "Name"
  Page: Name "Falcon" [Create]
Click "Create"
  Request: POST /workspaces, name: Falcon
  Page: Name "Falcon" [Create] (disabled)
Wait 200 ms
  Page:
    Name "Falcon" [Create]
    Falcon is taken
Type "Heron" into "Name"
  Page:
    Name "Heron" [Create]
    Falcon is taken
Click "Create"
  Request: POST /workspaces, name: Heron
  Page:
    Name "Heron" [Create] (disabled)
    Falcon is taken
Wait 200 ms
  Page:
    Name "" [Create]
    Heron is ready
```

- **One request.** `isSending` is true until the action has finished, and a disabled button can't be clicked a second time.
- **The text stays.** After an action, React resets the fields of the form. That's right when it worked, and annoying when it didn't, so the action returns the name together with the problem, and `defaultValue` puts it back.
- **Everyone gets the message.** With `role="status"`, a screen reader reads it out when it changes.

If the action throws, for example because the connection drops, the nearest [error boundary](/lessons/react-errors-and-loading) replaces the form. Catch the errors that a person can do something about, and return a message for them as well.

Checks in the browser, such as `required`, save people a trip to the server. The server has to check everything again, because anyone can send it a request without using your form.

## Controlled and uncontrolled inputs

In the example, the browser keeps the value of the field, and the code reads it when the form is submitted. That's an **uncontrolled** input.

In a **controlled** input, the value comes from state, and `onChange` updates it with every key:

`<input value={name} onChange={(event) => setName(event.target.value)} />`

You need it when the page has to react while someone types: a preview, a character counter, or a button that's only enabled when the text is long enough. It takes more code, and it renders the component on every key press.

Give a controlled input a string from the start, even if it's empty. When `value` is `undefined`, React takes the input for an uncontrolled one, and warns when a string arrives later.

## Show the result before it's saved

For a small action, such as a like, waiting for the server makes the app feel slow. An **optimistic update** shows the result you expect right away, and corrects it if the server disagrees. `useOptimistic` holds that temporary value while the request is on its way. Here, the server can't save the first like, and the second one works:

```tsx LikeButton.tsx
import { startTransition, useOptimistic, useState } from 'react';
import { saveLike } from './api';

export function LikeButton() {
  const [isLiked, setIsLiked] = useState(false);
  const [shown, setShown] = useOptimistic(isLiked);
  const [message, setMessage] = useState('');

  function toggle() {
    const next = !shown;
    setMessage('');
    startTransition(async () => {
      setShown(next);
      try {
        await saveLike(next);
        startTransition(() => setIsLiked(next));
      } catch {
        startTransition(() => setMessage("That couldn't be saved. Please try again."));
      }
    });
  }

  return (
    <>
      <button onClick={toggle}>{shown ? 'Liked' : 'Like'}</button>
      <p role="status">{message}</p>
    </>
  );
}
```

```tsx hidden api.ts
import { sent } from '../page';

let requests = 0;

export function saveLike(isLiked: boolean): Promise<void> {
  sent(`PUT /photos/7/like, liked: ${isLiked}`);
  requests += 1;
  const fails = requests === 1;
  return new Promise((resolve, reject) =>
    setTimeout(() => (fails ? reject(new Error('503')) : resolve()), 200),
  );
}
```

```tsx hidden
import { open } from '../page';
import { LikeButton } from './LikeButton';

const page = await open(<LikeButton />);
await page.click('Like');
await page.wait(200);
await page.click('Like');
await page.wait(200);
```

```output
Open the page
  Page: [Like]
Click "Like"
  Request: PUT /photos/7/like, liked: true
  Page: [Liked]
Wait 200 ms
  Page:
    [Like]
    That couldn't be saved. Please try again.
Click "Like"
  Request: PUT /photos/7/like, liked: true
  Page: [Liked]
Wait 200 ms
  Page: (no change)
```

`startTransition` tells React which work belongs together. When all of it is done, React drops the temporary value and shows `isLiked` again. After a success, that's the new value. After a failure, it's the old one, so the button goes back by itself.

Say so when that happens, as the example does, or people think they never clicked.

Two quick clicks send two requests, and they can still reach the server in the wrong order. For a like, that does little harm. Leave optimistic updates out where a wrong result matters, such as a payment.

## Explain it

Answer out loud before you open the points: **what's the difference between a controlled and an uncontrolled input?**

<details>
<summary>What a good answer covers</summary>

- A controlled input gets its `value` from state, and `onChange` updates that state. React decides what's in the field.
- An uncontrolled input keeps its own value, and you read it when the form is submitted, for example from `FormData`.
- Use a controlled one when the page has to react to every key, such as a preview or a counter.
- Otherwise, an uncontrolled one takes less code.
- Don't start a controlled input with `undefined`, or React treats it as uncontrolled at first.

</details>
