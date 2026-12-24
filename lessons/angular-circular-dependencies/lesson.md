> A **circular dependency** is when two or more services need each other, directly or through others, so none of them can be created first.

Say two services inject each other. To create the first, Angular needs the second. To create the second, it needs the first. So it stops with an error.

```ts
import { Component, forwardRef, inject, Injectable } from '@angular/core';
import { TestBed } from '@angular/core/testing';

@Injectable({ providedIn: 'root' })
class Session {
  private readonly log = inject<ActivityLog>(forwardRef(() => ActivityLog));
  user = 'Ana';

  end(): void {
    this.log.add('signed out');
  }
}

@Injectable({ providedIn: 'root' })
class ActivityLog {
  private readonly session = inject(Session);

  add(what: string): void {
    console.log(`${this.session.user} ${what}`);
  }
}

@Component({ selector: 'app-menu', template: `` })
class Menu {
  readonly session = inject(Session);
}

try {
  TestBed.createComponent(Menu);
} catch (error) {
  console.log(error instanceof Error ? error.message.split(' Find')[0] : error);
}
```

```output
NG0200: Circular dependency detected for `Session`. Source: DynamicTestModule. Path: Session -> ActivityLog -> Session.
```

NG0200 is the number to look up. In a real project the circle is rarely two services long. One asks for another, which asks for a third, and the third wants the first again. The error lists the path.

`forwardRef` only lets you mention a class before the line where it's defined. It doesn't break the circle.

## Pass it in

Often one of the two only needs a value. The log doesn't need the whole session. It needs a name.

```ts
import { inject, Injectable } from '@angular/core';
import { TestBed } from '@angular/core/testing';

@Injectable({ providedIn: 'root' })
class ActivityLog {
  add(who: string, what: string): void {
    console.log(`${who} ${what}`);
  }
}

@Injectable({ providedIn: 'root' })
class Session {
  private readonly log = inject(ActivityLog);
  private readonly user = 'Ana';

  end(): void {
    this.log.add(this.user, 'signed out');
  }
}

TestBed.inject(Session).end();
```

```output
Ana signed out
```

The arrows go one way now, and the log can be used by something that has no session.

## Or take out what they share

If both really need the same thing, it's a third service. Here both only wanted to know who's signed in.

```ts
import { inject, Injectable, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

@Injectable({ providedIn: 'root' })
class CurrentUser {
  readonly name = signal('Ana');
}

@Injectable({ providedIn: 'root' })
class ActivityLog {
  private readonly user = inject(CurrentUser);

  add(what: string): void {
    console.log(`${this.user.name()} ${what}`);
  }
}

@Injectable({ providedIn: 'root' })
class Session {
  private readonly user = inject(CurrentUser);
  private readonly log = inject(ActivityLog);

  end(): void {
    this.log.add('signed out');
    this.user.name.set('nobody');
  }
}

TestBed.inject(Session).end();
TestBed.inject(ActivityLog).add('is here');
```

```output
Ana signed out
nobody is here
```

## Asking later

You can also inject the `Injector` and call `injector.get(Session)` inside the method. By then both exist, so there's no error. The circle is still there, and the two still can't be understood or tested apart. The usual place where it's hard to avoid is an HTTP interceptor, a function that every request goes through, when it needs a service that makes requests itself.

## Circles between files

Two files that import each other are a different problem with the same name. The error is often `Cannot access 'X' before initialization`, or something that's `undefined` when it clearly isn't. A frequent cause is an `index.ts` that exports a whole folder, imported from inside that same folder. Import the file directly there, and let `madge --circular` or the lint rule `import/no-cycle` find the rest.
