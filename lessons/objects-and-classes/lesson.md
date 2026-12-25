> An **object** is a collection of named values, called properties. A **class** is a template for objects that share the same methods.

In JavaScript, you can create an object by writing it down, without a class. That's different from languages such as Java, and it changes how people design programs. Most data travels as plain objects, and classes are kept for the cases that need them.

This one describes a film. The example changes it, takes it apart, and makes a longer version of it:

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

Taking properties out with `{ title }` is called **destructuring**. `{ ...film }` creates a new object with the same properties, and whatever you write after it replaces what was copied. The original film still has 98 minutes.

## Describing the shape

An **interface** lists the properties that an object must have. TypeScript only looks at the shape: any object with the right properties will do, wherever it came from. This is called **structural typing**. In this example, a place may or may not have an address:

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

The `?` in the interface makes a property optional. In the code, `?.` is **optional chaining**: if the value before it is `undefined` or `null`, the result is `undefined`, and nothing throws. `type Place = { ... }` works just as well here.

There's one extra check. If you write an object right where it's needed, it may not have properties that the interface doesn't list. That catches typos, such as `adress`, which would otherwise be accepted in silence because the property is optional.

## Classes

A class keeps data together with the rules for changing it. If the balance of an account were a plain property, any code could set it to a negative number. Here, the only way to change it is `deposit`, which can refuse a bad amount:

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

`new` creates an object and runs the **constructor**. Each object has its own amount, so Ana's deposit doesn't affect Bo.

Properties that start with `#` are private, and they can't be reached from outside the class. TypeScript also has the keyword `private`, but that's only checked before the code runs. `#` holds while it runs, too. A property marked `static` belongs to the class itself, and all of its objects share it.

Two objects with the same properties aren't equal, because `===` is only true for the same object. A class can't change that in JavaScript, so compare the properties that matter.

## Extending a class

A class can take over the properties and methods of another with `extends`, and replace some of them. A rooster, for example, wakes you just as an alarm does, with a different sound:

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

`ring` was inherited from `Alarm`, and it called the `sound` of `Rooster`.

Behind the scenes, all objects of a class share one object that holds the methods, called the **prototype**. When you call a method, JavaScript looks for it on the object first, then on its prototype, and then on the prototype of that one. The method of `Rooster` was found first.

## Do you need a class?

Often you don't. Plain objects and functions cover most code. A class is a good choice when data and the rules for changing it belong together, as in `Account`, or when a framework asks for one.

Keep `extends` for cases where one thing really is a kind of the other. If a class only needs another one's help, give it a property that holds it, which is called **composition**. It's easier to change later, because the two only share the methods that you call.

## The four ideas of object-oriented programming

Object-oriented programming is usually summed up in four terms, and the examples above show all of them:

- **Encapsulation:** an object keeps its data private and controls how it changes, as `Account` does.
- **Abstraction:** code depends on what something does and leaves out how, as `describe` does with a `Place`.
- **Inheritance:** a class takes over the properties and methods of another, as `Rooster` does.
- **Polymorphism:** the same call does different things, depending on the object, as `sound` does inside `ring`.

## Interface or class?

They look similar in the code, and they're used for different things. An interface only describes a shape for the type checker, and it's gone when the code runs. A class is still there while it runs, so you can create objects from it and check them with `instanceof`. A class also counts as a type, so you can use its name wherever a type goes.

## Explain it

Answer out loud before you open the points: **what's the difference between an interface and a class in TypeScript?**

<details>
<summary>What a good answer covers</summary>

- An interface only describes a shape. It's used by the type checker and is gone when the code runs.
- A class exists while the code runs. You can create objects from it, and check them with `instanceof`.
- An object fits an interface if it has the right properties. It doesn't have to say that it implements it.
- A class also counts as a type, so you can use its name wherever a type goes.

</details>
