> A **circular dependency** is a chain of dependencies that leads back to its start: two or more services need each other, directly or through others, so none of them can be created first.

Nobody plans one. A service gets one more dependency for a good reason, and that dependency already needed the service, perhaps through two others. The error then appears in a part of the application that you didn't touch. It's also a sign that something is in the wrong place: services in a circle can't be understood, tested or reused without each other.

An application keeps a log of what people do. `Session` knows who's signed in, and tells `ActivityLog` when they sign out. `ActivityLog` asks `Session` for the name, and `saveActivity` sends it to the server:

```ts session.ts
import { inject, Service, signal } from '@angular/core';
import { ActivityLog } from './activity-log';

@Service()
export class Session {
  private readonly log = inject(ActivityLog);
  readonly user = signal('Ana');

  signOut(): void {
    this.log.add('signed out');
    this.user.set('');
  }
}
```

```ts activity-log.ts
import { inject, Service } from '@angular/core';
import { saveActivity } from './api';
import { Session } from './session';

@Service()
export class ActivityLog {
  private readonly session = inject(Session);

  add(action: string): void {
    saveActivity(this.session.user(), action);
  }
}
```

```ts account-menu.ts
import { Component, inject } from '@angular/core';
import { Session } from './session';

@Component({
  selector: 'app-account-menu',
  template: `
    @if (session.user(); as user) {
      <p>Signed in as {{ user }}</p>
      <button (click)="session.signOut()">Sign out</button>
    } @else {
      <p>You're signed out</p>
    }
  `,
})
export class AccountMenu {
  protected readonly session = inject(Session);
}
```

```ts hidden api.ts
import { sent } from '../page';

export function saveActivity(user: string, action: string): void {
  sent(`POST /activities, ${user} ${action}`);
}
```

```ts hidden
import { note, open } from '../page';
import { AccountMenu } from './account-menu';

try {
  await open(AccountMenu);
} catch (error) {
  const [, summary = '', path = ''] = /^Error: (.*?)\. .*Path: (.*?)\./.exec(String(error)) ?? [];
  note('Error', summary);
  note('Path', path);
}
```

```output
Open the page
  Error: NG0200: Circular dependency detected for `Session`
  Path: Session -> ActivityLog -> Session
```

NG0200 is the number to look up in Angular's documentation. The path is the part you need: `Session` asks for `ActivityLog`, which asks for `Session` again. In a real project, three or four services are often in between, and the path lists them all.

Each arrow in the path is a place where you could cut the circle. Look for the one that needs the least from the service it asks for.

## Pass the value in

`ActivityLog` asks for the whole session, but all it needs is a name. So let the caller pass it:

```ts activity-log.ts
import { Service } from '@angular/core';
import { saveActivity } from './api';

@Service()
export class ActivityLog {
  add(user: string, action: string): void {
    saveActivity(user, action);
  }
}
```

```ts session.ts
import { inject, Service, signal } from '@angular/core';
import { ActivityLog } from './activity-log';

@Service()
export class Session {
  private readonly log = inject(ActivityLog);
  readonly user = signal('Ana');

  signOut(): void {
    this.log.add(this.user(), 'signed out');
    this.user.set('');
  }
}
```

```ts hidden
import { open } from '../page';
import { AccountMenu } from './account-menu';

const page = await open(AccountMenu);
await page.click('Sign out');
```

```output
Open the page
  Page:
    Signed in as Ana
    [Sign out]
Click "Sign out"
  Request: POST /activities, Ana signed out
  Page: You're signed out
  Gone: [Sign out]
```

`Session` still needs `ActivityLog`, but not the other way around. The log no longer cares where the name comes from, so it's easier to test, and other parts of the application can use it before anyone has signed in.

## Move what both need into a third service

Passing the name works well as long as only a few places write to the log. With fifty of them, each would have to know who's signed in, only to pass it on. Then the name deserves a service of its own, which both of the others can use:

```ts current-user.ts
import { Service, signal } from '@angular/core';

@Service()
export class CurrentUser {
  readonly name = signal('Ana');
}
```

```ts activity-log.ts
import { inject, Service } from '@angular/core';
import { saveActivity } from './api';
import { CurrentUser } from './current-user';

@Service()
export class ActivityLog {
  private readonly currentUser = inject(CurrentUser);

  add(action: string): void {
    saveActivity(this.currentUser.name(), action);
  }
}
```

```ts session.ts
import { inject, Service } from '@angular/core';
import { ActivityLog } from './activity-log';
import { CurrentUser } from './current-user';

@Service()
export class Session {
  private readonly currentUser = inject(CurrentUser);
  private readonly log = inject(ActivityLog);
  readonly user = this.currentUser.name.asReadonly();

  signOut(): void {
    this.log.add('signed out');
    this.currentUser.name.set('');
  }
}
```

```ts hidden
import { open } from '../page';
import { AccountMenu } from './account-menu';

const page = await open(AccountMenu);
await page.click('Sign out');
```

```output
Open the page
  Page:
    Signed in as Ana
    [Sign out]
Click "Sign out"
  Request: POST /activities, Ana signed out
  Page: You're signed out
  Gone: [Sign out]
```

`CurrentUser` doesn't need any other service, so it can't become part of a circle.

## What only hides the circle

- **`forwardRef`** lets you mention a class above the line that defines it. That's a different problem, and the error stays.
- **`Injector`** does make the error go away. You inject it instead of the service, and call `injector.get(Session)` inside the method, when both services exist. But they still depend on each other, and now the error can't warn you. Use it only when you can't change either of the two, for example because one comes from a library.

## A circle that starts with a request

There's one circle that you won't see when the application starts. A service sends a request in its own constructor, and an interceptor, which is a function that every request goes through, injects that same service. It isn't finished yet, so you get NG0200, but as the error of the request. If the service handles that like any other failed request, nobody notices what went wrong. Send the request from a method that's called after the service has been created.

## Files that import each other

Two files can form a circle too, even when no service is involved. The error then says `Cannot access 'X' before initialization`, or something is `undefined` although it's clearly exported. A frequent cause is an `index.ts` that exports everything in a folder, while a file in that same folder imports from it. Import the file directly there. To find the other circles, run `madge --circular`, or turn on the lint rule `import/no-cycle`.

## Explain it

Answer out loud before you open the points: **Angular reports a circular dependency between your services. How do you fix it?**

<details>
<summary>What a good answer covers</summary>

- Two or more services need each other, directly or through others, so none of them can be created first. The path in the error lists them.
- Look for the service that needs the least from the one it asks for. Often it's a single value, which the caller can pass to its method.
- If many places would have to pass it, move what both services need into a third one that depends on neither.
- Getting the service later through `Injector` only hides the circle. Do that when you can't change either of them.
- Files can import each other in a circle too, often through an `index.ts`. That's a different error, and importing the file directly fixes it.

</details>
