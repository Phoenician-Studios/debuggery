> A **service** is a class for work that isn't about one screen, such as calling an API, holding who is signed in or applying business rules. Classes that need one receive it through **dependency injection**: they get the objects they depend on from outside instead of creating them.

If a component creates a service itself with `new`, three things go wrong. Every component gets an object of its own, so they can't share data. The component has to know how the service is built, and what that service needs in turn. And a test can't put anything else in its place, so it sends real requests.

With dependency injection, a component only names the class it needs. The **injector**, which is a part of Angular, creates the object and hands it out. In a music app, the number of songs at the top and the buttons further down belong to different components, and both work with the same playlist:

```ts playlist.ts
import { computed, Service, signal } from '@angular/core';

@Service()
export class Playlist {
  private readonly songs = signal<readonly string[]>([]);
  readonly count = computed(() => this.songs().length);

  add(song: string): void {
    this.songs.update((songs) => [...songs, song]);
  }
}
```

```ts song-count.ts
import { Component, inject } from '@angular/core';
import { Playlist } from './playlist';

@Component({
  selector: 'app-song-count',
  template: `<p>Songs: {{ playlist.count() }}</p>`,
})
export class SongCount {
  protected readonly playlist = inject(Playlist);
}
```

```ts add-song.ts
import { Component, inject, input } from '@angular/core';
import { Playlist } from './playlist';

@Component({
  selector: 'app-add-song',
  template: `<button (click)="playlist.add(song())">Add {{ song() }}</button>`,
})
export class AddSong {
  readonly song = input.required<string>();
  protected readonly playlist = inject(Playlist);
}
```

```ts hidden
import { Component } from '@angular/core';
import { open } from '../page';
import { AddSong } from './add-song';
import { SongCount } from './song-count';

@Component({
  selector: 'app-root',
  imports: [AddSong, SongCount],
  template: `<app-song-count /><app-add-song song="Harvest Moon" />`,
})
class App {}

const page = await open(App);
await page.click('Add Harvest Moon');
```

```output
Open the page
  Page:
    Songs: 0
    [Add Harvest Moon]
Click "Add Harvest Moon"
  Page: Songs: 1
```

The two components don't know about each other. The first time somebody asks for `Playlist`, the injector creates one, and after that everyone gets the same object. The number changed because it's a signal that both of them can reach.

The list itself is private, and other classes can only use `count` and `add`. When something odd ends up in the playlist, there's one method to look at.

`@Service()` marks a class that the injector can create. Older code has `@Injectable({ providedIn: 'root' })`, which does the same. `inject` only works while Angular is creating something, such as in a field or a constructor. In a click handler, it throws an error.

In a test, you can hand the component another object under the same name, with a provider such as `{ provide: Playlist, useValue: … }`. The lesson on [testing](/lessons/angular-testing) shows how.

## One for everyone, or one each

One object for the whole application is right for a playlist, and wrong for data that belongs to one part of the page. In an app for vacation photos, every photo has a field for a comment, and a service keeps what somebody has written so far:

```ts comment-draft.ts
import { Service, signal } from '@angular/core';

@Service()
export class CommentDraft {
  readonly text = signal('');
}
```

```ts comment-field.ts
import { Component, inject, input } from '@angular/core';
import { CommentDraft } from './comment-draft';

@Component({
  selector: 'app-comment-field',
  template: `
    <p>
      <label>
        Comment on {{ photo() }}
        <input #field [value]="draft.text()" (input)="draft.text.set(field.value)" />
      </label>
    </p>
  `,
})
export class CommentField {
  readonly photo = input.required<string>();
  protected readonly draft = inject(CommentDraft);
}
```

```ts hidden
import { Component } from '@angular/core';
import { open } from '../page';
import { CommentField } from './comment-field';

@Component({
  selector: 'app-root',
  imports: [CommentField],
  template: `<app-comment-field photo="Beach" /><app-comment-field photo="Boat" />`,
})
class App {}

const page = await open(App);
await page.type('What a view', 'Comment on Beach');
```

```output
Open the page
  Page:
    Comment on Beach ""
    Comment on Boat ""
Type "What a view" into "Comment on Beach"
  Page:
    Comment on Beach "What a view"
    Comment on Boat "What a view"
```

The comment on the beach also appears under the boat, because both fields got the same `CommentDraft`. A **provider** on the component gives each field one of its own:

```diff comment-field.ts
   selector: 'app-comment-field',
+  providers: [CommentDraft],
```

```output
Open the page
  Page:
    Comment on Beach ""
    Comment on Boat ""
Type "What a view" into "Comment on Beach"
  Page:
    Comment on Beach "What a view"
    Comment on Boat ""
```

The object is shared with the components inside that field, and Angular destroys it together with the field. To make sure that nobody uses the shared one by accident, mark the class `@Service({ autoProvided: false })`. Then it only exists where a provider lists it.

When a class is injected, Angular first looks for a provider on the component that asked, then on its parents, and finally in the application. This is called **hierarchical dependency injection**. If it finds none, you get the error `No provider found for …`, and those are the places to check.

If you know Spring, this is the same idea as its container, and a service for the whole application is a singleton, which is also the default for a Spring bean.

## Explain it

Answer out loud before you open the points: **how does Angular decide which instance of a service a component gets?**

<details>
<summary>What a good answer covers</summary>

- The component asks for the class with `inject`. It doesn't create it.
- Angular looks for a provider on the component, then on its parents, then in the application.
- `@Service()`, or `providedIn: 'root'` in older code, gives the whole application one instance, a singleton.
- A provider on a component gives every copy of that component its own instance, which is destroyed with it.
- A test can provide a different object, because the component never creates the service itself.

</details>
