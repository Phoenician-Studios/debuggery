> A **service** is a class for work that isn't about one screen, such as calling an API, holding who is signed in or keeping the rules. Classes that need one receive it through **dependency injection**: they get the objects they depend on from outside instead of creating them.

In Angular, the part that hands them out is the injector. You ask it for a service with `inject`. The first time somebody asks for a class marked `@Service()`, it creates one, and after that everyone gets the same one. In older code you'll see `@Injectable({ providedIn: 'root' })`, which does the same.

```ts
import { Component, computed, inject, Service, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

@Service()
class Playlist {
  private readonly songs = signal<readonly string[]>([]);
  readonly count = computed(() => this.songs().length);

  add(song: string): void {
    this.songs.update((songs) => [...songs, song]);
  }
}

@Component({ selector: 'app-badge', template: `{{ playlist.count() }} songs` })
class Badge {
  protected readonly playlist = inject(Playlist);
}

@Component({ selector: 'app-add', template: `<button (click)="playlist.add('Blue')">Add</button>` })
class AddButton {
  protected readonly playlist = inject(Playlist);
}

const badge = TestBed.createComponent(Badge);
const addButton = TestBed.createComponent(AddButton);
await addButton.whenStable();
addButton.nativeElement.querySelector('button').click();
await badge.whenStable();
console.log(badge.nativeElement.textContent);
```

```output
1 songs
```

The two components have never heard of each other. They share a service, and the service shares a signal.

The list itself is private, and only `count` and `add` are public. When something odd ends up in the playlist, there is one method to look at.

`inject` only works while Angular is creating something: in a field, a constructor, or a function called from there. Call it in a click handler and you get an error.

## Swapping one for a test

Because components ask for a service and don't create it, you can hand them a different one.

```ts
import { Component, inject, Service } from '@angular/core';
import { TestBed } from '@angular/core/testing';

@Service()
class Clock {
  hour(): number {
    return new Date().getHours();
  }
}

@Component({
  selector: 'app-greeting',
  template: `Good {{ clock.hour() < 12 ? 'morning' : 'afternoon' }}`,
})
class Greeting {
  protected readonly clock = inject(Clock);
}

TestBed.configureTestingModule({
  providers: [{ provide: Clock, useValue: { hour: () => 9 } }],
});
const fixture = TestBed.createComponent(Greeting);
await fixture.whenStable();
console.log(fixture.nativeElement.textContent);
```

```output
Good morning
```

The test passes at any time of day.

## One for everyone, or one each

Where you provide a service decides who shares it.

```ts
import { Component, inject, Service } from '@angular/core';
import { TestBed } from '@angular/core/testing';

@Service({ autoProvided: false })
class Draft {
  text = '';
}

@Component({ selector: 'app-editor', template: ``, providers: [Draft] })
class Editor {
  readonly draft = inject(Draft);
}

const first = TestBed.createComponent(Editor).componentInstance;
const second = TestBed.createComponent(Editor).componentInstance;
first.draft.text = 'Dear Sam';
console.log(JSON.stringify(second.draft.text));
```

```output
""
```

- `@Service()` gives the whole application one. Start with this.
- `autoProvided: false` leaves it to you to provide the service. `providers` on a component gives each copy of the component its own, shared with the components inside it, and gone when it's gone.

Angular looks for a provider on the component that asked, then its parents, then the application. This is called **hierarchical dependency injection**. If nobody has one, the error says `No provider found for ...`, and that list of places is where to look.

If you know Spring, this is the same idea, and `root` is a singleton bean.

## Explain it

Answer out loud before you open the points: **how does Angular decide which instance of a service a component gets?**

<details>
<summary>What a good answer covers</summary>

- The component asks for the class with `inject`. It doesn't create it.
- Angular looks for a provider on the component, then on its parents, then in the application.
- `@Service()`, or `providedIn: 'root'` in older code, gives the whole application one instance, a singleton.
- A provider on a component gives every copy of that component its own instance, which is destroyed with it.
- A test can provide a different object, because the component never names the way it's made.

</details>
