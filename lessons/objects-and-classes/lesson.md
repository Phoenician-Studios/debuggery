## account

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

  summary() {
    return `${this.owner} has ${this.#cents} cents`;
  }
}

const ana = new Account('Ana');
const bo = new Account('Bo');
ana.deposit(500);
console.log(ana.summary());
console.log(bo.summary());
```

```output
Ana has 500 cents
Bo has 0 cents
```

`new` creates an object and runs the **constructor**, which sets it up. `this` is the object that the method was called on, and the data that it holds is in its **properties**.

## private

A property that starts with `#` is private, and can't be reached from outside the class. TypeScript also has the keyword `private`, but that's only checked before the code runs. `#` still holds while it runs.

`readonly` lets other code read a property, but not give it another value. Like `private`, only TypeScript checks this.

## static

```ts
class Route {
  static readonly kmPerMile = 1.609344;
  readonly miles: number;

  constructor(miles: number) {
    this.miles = miles;
  }

  kilometers() {
    return Route.toKilometers(this.miles);
  }

  static toKilometers(miles: number) {
    return miles * Route.kmPerMile;
  }
}

console.log(new Route(50).kilometers());
console.log(Route.toKilometers(10));
```

```output
80.4672
16.09344
```

You reach a `static` property or method through the class, as in `Route.toKilometers(10)`. Be careful with static properties that change. There's only one of each for the whole program, so one test or one request can affect another.

## interfaces

```ts
interface Shape {
  area(): number;
}

class Square implements Shape {
  readonly side: number;

  constructor(side: number) {
    this.side = side;
  }

  area() {
    return this.side ** 2;
  }
}

class Circle implements Shape {
  readonly radius: number;

  constructor(radius: number) {
    this.radius = radius;
  }

  area() {
    return Math.PI * this.radius ** 2;
  }
}

const shapes: Shape[] = [new Square(2), new Circle(1)];
for (const shape of shapes) {
  console.log(shape.area().toFixed(2));
}
```

```output
4.00
3.14
```

An **interface** lists what an object must have. `implements` asks TypeScript to check that the class has all of that, and it's optional. Any object with the right properties and methods is a `Shape`, wherever it came from, which is called **structural typing**.

An interface is gone when the code runs. A class is still there, so you can create objects from it and check them with `instanceof`. The name of a class also works as a type.

## inheritance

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

console.log(new Alarm().ring());
console.log(new Rooster().ring());
```

```output
beep beep
cock-a-doodle-doo cock-a-doodle-doo
```

`override` makes TypeScript check that the parent has a method with that name. If a class with a parent has a constructor of its own, it has to call `super(...)` before it uses `this`.

Behind the scenes, all objects of a class share one object that holds the methods, called the **prototype**. When you call a method, JavaScript looks for it on the object first, then on its prototype, and then on the prototype of that one.

## data

```ts
interface Film {
  title: string;
  minutes: number;
  director?: { name: string };
}

const film: Film = { title: 'Harbor', minutes: 96 };
const longer = { ...film, minutes: 120 };
console.log(film.minutes, longer.minutes);

const { title } = longer;
console.log(title, 'by', film.director?.name ?? 'somebody');
```

```output
96 120
Harbor by somebody
```

In JavaScript, you can create an object by writing it down, without a class. Most data travels this way, and many programs need few classes of their own.

- `{ ...film, minutes: 120 }` creates a new object with the same properties, and gives `minutes` another value.
- `{ title }` on the left side of `=` takes a property out, which is called **destructuring**.
- The `?` in the interface makes a property optional. `?.` is **optional chaining**: if the value before it is `undefined` or `null`, the result is `undefined`, and nothing throws.

If you write an object right where a `Film` is expected, TypeScript also rejects properties that the interface doesn't list. That catches typos such as `minuts`.

## comparing

```ts
const film = { title: 'Harbor', minutes: 96 };
const copy = { ...film };

console.log(film === copy);
console.log(film.title === copy.title && film.minutes === copy.minutes);
```

```output
false
true
```

`===` is only true for the same object, and a class can't change that. To find out whether two objects have the same contents, compare the properties that matter.

## explaining

Answer out loud before you open the points: **what's the difference between an interface and a class in TypeScript?**

<details>
<summary>What a good answer covers</summary>

- An interface only describes a shape. It's used by the type checker and is gone when the code runs.
- A class exists while the code runs. You can create objects from it, and check them with `instanceof`.
- An object fits an interface if it has the right properties. It doesn't have to name the interface.
- A class also counts as a type, so you can use its name wherever a type goes.

</details>
