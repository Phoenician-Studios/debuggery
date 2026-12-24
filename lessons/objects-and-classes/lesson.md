> An **object** is a collection of named values, called properties. A **class** is a template for objects that share the same methods.

```ts
const film = { title: 'Harbor', minutes: 96, tags: ['drama'] };

film.minutes = 98;
console.log(film.title, film['minutes']);

const { title, ...rest } = film;
console.log(title, rest);

const longer = { ...film, minutes: 120 };
console.log(film.minutes, longer.minutes);
```

```output
Harbor 98
Harbor { minutes: 98, tags: [ 'drama' ] }
98 120
```

Taking properties out with `{ title }` is called destructuring. `{ ...film }` makes a new object with the same properties, and what you write after it wins.

## Describing the shape

An **interface** lists the properties an object must have. TypeScript only looks at the shape: any object with the right properties will do, wherever it came from. This is called structural typing. There's one extra check: an object written right where it's needed may not have properties that the interface doesn't list, which catches typos.

```ts
interface Place {
  name: string;
  address?: { city: string };
}

const describe = (place: Place) => `${place.name}, ${place.address?.city ?? 'somewhere'}`;

console.log(describe({ name: 'The Owl', address: { city: 'Porto' } }));
console.log(describe({ name: 'Pop-up' }));
```

```output
The Owl, Porto
Pop-up, somewhere
```

The `?` in the interface makes a property optional. `?.` is optional chaining: if what's before it is `undefined` or `null`, the result is `undefined` and nothing throws. `type Place = { ... }` works just as well here.

## Classes

```ts
class Account {
  #cents = 0;
  readonly owner: string;

  constructor(owner: string) {
    this.owner = owner;
  }

  deposit(amount: number) {
    if (amount <= 0) throw new Error('Deposit something');
    this.#cents += amount;
  }

  get summary() {
    return `${this.owner} has ${this.#cents} cents`;
  }
}

const ana = new Account('Ana');
ana.deposit(500);
console.log(ana.summary);
console.log(new Account('Bo').summary);
```

```output
Ana has 500 cents
Bo has 0 cents
```

`new` makes an object and runs the constructor. Properties that start with `#` are private, so the only way to change the amount is `deposit`, which can refuse a bad one. TypeScript's `private` keyword is only checked before the code runs, and `#` holds while it runs too.

Two objects with the same properties aren't equal: `===` is only true for the same object. JavaScript has no way for a class to change that, so compare the properties that matter. A property marked `static` belongs to the class itself, and all its objects share it.

## Extending a class

```ts
class Alarm {
  sound() {
    return 'beep';
  }
  ring() {
    return `${this.sound()} ${this.sound()}`;
  }
}

class Rooster extends Alarm {
  override sound() {
    return 'cock-a-doodle-doo';
  }
}

console.log(new Rooster().ring());
console.log(new Rooster() instanceof Alarm);
```

```output
cock-a-doodle-doo cock-a-doodle-doo
true
```

Behind the scenes, objects made from a class share one object that holds the methods, called the prototype. When you call a method, JavaScript looks on the object first, then on its prototype, then on the prototype of that.

## The four ideas of object-oriented programming

- **Encapsulation:** an object keeps its data private and controls how it changes. `Account` does this.
- **Abstraction:** code depends on what something does, not on how. `describe` only needs a `Place`.
- **Inheritance:** a class takes over the properties and methods of another. `Rooster` does.
- **Polymorphism:** the same call does different things, depending on the object. `ring` calls `sound`, and a `Rooster` answers in its own way.

## Do you need a class?

Often you don't. Plain objects and functions cover most code. A class is a good choice when data and the rules for changing it belong together, as in `Account`, or when a framework asks for one. Keep `extends` for real cases of "is a kind of". When a class only needs another one's help, give it a property that holds it, which is called composition.

## Explain it

Answer out loud before you open the points: **what's the difference between an interface and a class in TypeScript?**

<details>
<summary>What a good answer covers</summary>

- An interface only describes a shape. It's used by the type checker and is gone when the code runs.
- A class exists while the code runs. You can create objects from it, and check them with `instanceof`.
- An object fits an interface if it has the right properties. It doesn't have to say that it implements it.
- A class also counts as a type, so you can use its name wherever a type goes.

</details>
