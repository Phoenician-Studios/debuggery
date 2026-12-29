> **Coupling** is the degree to which the modules of a program depend on each other. **Cohesion** is the degree to which the parts inside one module belong together.

A **module** is any part of a program with a boundary around it, such as a class, a package or a whole service. Coupling and cohesion decide how much a change costs. With loose coupling and high cohesion, most changes stay inside one module, and you only have to understand that one. Without them, the same change has to be made in several places, and somebody has to know about all of them.

Larger decisions about architecture, such as whether to divide an application into services, depend on the same two ideas. A few lines of code are enough to show both.

## Coupled without a call

A company rents musical instruments to schools. A school pays per month, gets an invoice for the whole rental, and gets a reminder if it doesn't pay. Then the company starts to give new schools one month for free, and a developer adds that to the invoice:

```ts
interface Rental {
  months: number;
  free: number;
  price: number;
}

function invoice({ months, free, price }: Rental): string {
  return `Invoice: ${(months - free) * price} euros`;
}

function reminder({ months, price }: Rental): string {
  return `Reminder: ${months * price} euros`;
}

const cello: Rental = { months: 10, free: 1, price: 30 };
console.log(invoice(cello));
console.log(reminder(cello));
```

```java
record Rental(int months, int free, int price) {}

String invoice(Rental rental) {
  return "Invoice: " + (rental.months() - rental.free()) * rental.price() + " euros";
}

String reminder(Rental rental) {
  return "Reminder: " + rental.months() * rental.price() + " euros";
}

void main() {
  var cello = new Rental(10, 1, 30);
  IO.println(invoice(cello));
  IO.println(reminder(cello));
}
```

```python
from dataclasses import dataclass


@dataclass
class Rental:
    months: int
    free: int
    price: int


def invoice(rental):
    return f"Invoice: {(rental.months - rental.free) * rental.price} euros"


def reminder(rental):
    return f"Reminder: {rental.months * rental.price} euros"


cello = Rental(months=10, free=1, price=30)
print(invoice(cello))
print(reminder(cello))
```

```output
Invoice: 270 euros
Reminder: 300 euros
```

The school gets an invoice for 270 euros, and then a reminder to pay 300. Neither function calls the other, so nothing warned the developer that the reminder had to change as well. They're coupled all the same, because both contain the rule for what a rental costs. Whenever that rule changes, both have to.

The rule belongs with the data that it uses. In this version, `Rental` calculates the total, and the other two ask for it:

```ts
class Rental {
  readonly #months: number;
  readonly #free: number;
  readonly #price: number;

  constructor(months: number, free: number, price: number) {
    this.#months = months;
    this.#free = free;
    this.#price = price;
  }

  total(): number {
    return (this.#months - this.#free) * this.#price;
  }
}

const invoice = (rental: Rental) => `Invoice: ${rental.total()} euros`;
const reminder = (rental: Rental) => `Reminder: ${rental.total()} euros`;

const cello = new Rental(10, 1, 30);
console.log(invoice(cello));
console.log(reminder(cello));
```

```java
class Rental {
  private final int months;
  private final int free;
  private final int price;

  Rental(int months, int free, int price) {
    this.months = months;
    this.free = free;
    this.price = price;
  }

  int total() {
    return (months - free) * price;
  }
}

String invoice(Rental rental) {
  return "Invoice: " + rental.total() + " euros";
}

String reminder(Rental rental) {
  return "Reminder: " + rental.total() + " euros";
}

void main() {
  var cello = new Rental(10, 1, 30);
  IO.println(invoice(cello));
  IO.println(reminder(cello));
}
```

```python
class Rental:
    def __init__(self, months, free, price):
        self._months = months
        self._free = free
        self._price = price

    def total(self):
        return (self._months - self._free) * self._price


def invoice(rental):
    return f"Invoice: {rental.total()} euros"


def reminder(rental):
    return f"Reminder: {rental.total()} euros"


cello = Rental(months=10, free=1, price=30)
print(invoice(cello))
print(reminder(cello))
```

```output
Invoice: 270 euros
Reminder: 270 euros
```

Both still depend on `Rental`, but the coupling is looser than before. The invoice only relies on the fact that a rental has a total. How that total is calculated no longer matters outside the class. If schools get a discount for a whole orchestra next year, only `Rental` has to change.

What a module lets the others use is called its **interface**. Here that's the total. Keeping everything else inside, above all the decisions that are likely to change, is called **information hiding**.

## How much one module knows

Coupling isn't something that you either have or don't have. What matters is how much one module has to know about another. These are four of the classic kinds, from tight to loose:

| Kind             | What a module relies on                             | For example                                                |
| ---------------- | --------------------------------------------------- | ---------------------------------------------------------- |
| Content coupling | How the other one works inside                      | The invoice reads the table that the rentals are stored in |
| Common coupling  | Data that every module can change                   | Both use a global variable with the current school         |
| Control coupling | How the other one decides, because it passes a flag | `total` takes an argument that says "for a reminder"       |
| Data coupling    | The values that it passes and gets back             | The invoice asks for the total                             |

With content coupling, any change inside the other module can break yours. With data coupling, only a change to what it promises can. You don't have to remember the names, but it's worth asking what kind of change in one module would break the other.

## What belongs together

Cohesion asks a similar question about the inside of a module. `Rental` is cohesive, because everything in it is about the terms of a rental, and changes when those terms change.

The opposite is the file called `helpers` or `utils` that most projects have at some point. It holds the tax rate, a function that formats dates and another one that checks email addresses. They have nothing in common except that nobody knew where else to put them. Every other module depends on that file, so whoever changes it has to consider all of them.

To find out how cohesive a module is, ask which requests would make you open it. If changes to the prices and changes to the layout of a letter both do, the module has two jobs. Keep the code together that changes for the same reason, and keep the rest apart.

## Ask the version history

You don't have to guess what changes together, because your version history has recorded it. This takes the last six commits of the rental company's application, with the files that each one changed, and counts how often two files were changed in the same commit:

```ts
const commits = [
  ['invoice', 'reminder'],
  ['repair'],
  ['invoice', 'reminder', 'repair'],
  ['invoice', 'rental'],
  ['invoice', 'reminder'],
  ['rental', 'repair'],
];

const together = new Map<string, number>();
for (const files of commits) {
  files.forEach((first, index) => {
    for (const second of files.slice(index + 1)) {
      const pair = `${first} and ${second}`;
      together.set(pair, (together.get(pair) ?? 0) + 1);
    }
  });
}

for (const [pair, count] of together) {
  if (count > 1) console.log(`${pair}: ${count} of ${commits.length} commits`);
}
```

```java
void main() {
  var commits = List.of(
      List.of("invoice", "reminder"),
      List.of("repair"),
      List.of("invoice", "reminder", "repair"),
      List.of("invoice", "rental"),
      List.of("invoice", "reminder"),
      List.of("rental", "repair"));

  var together = new LinkedHashMap<String, Integer>();
  for (var files : commits) {
    for (int first = 0; first < files.size(); first++) {
      for (int second = first + 1; second < files.size(); second++) {
        together.merge(files.get(first) + " and " + files.get(second), 1, Integer::sum);
      }
    }
  }

  together.forEach((pair, count) -> {
    if (count > 1) IO.println(pair + ": " + count + " of " + commits.size() + " commits");
  });
}
```

```python
from collections import Counter
from itertools import combinations

commits = [
    ["invoice", "reminder"],
    ["repair"],
    ["invoice", "reminder", "repair"],
    ["invoice", "rental"],
    ["invoice", "reminder"],
    ["rental", "repair"],
]

together = Counter()
for files in commits:
    together.update(combinations(files, 2))

for (first, second), count in together.items():
    if count > 1:
        print(f"{first} and {second}: {count} of {len(commits)} commits")
```

```output
invoice and reminder: 3 of 6 commits
```

The invoice and the reminder changed together in three of six commits, although neither calls the other. This is called **change coupling**, and it finds the kind of dependency that the first example had.

In a real project, `git log --name-only` lists the files of each commit. Leave out the commits that touch everything, such as a new code style. Files in different modules that keep changing together are a sign that the boundary between them is in the wrong place. If a module nearly always changes by itself, its boundary is a good one. When a team discusses where to divide an application, these counts are evidence that everybody can check.

## Trade-offs

- **Some coupling is necessary.** Modules that don't depend on each other at all don't work together either. Depend on what's likely to stay. A rental will always have a total, while the way it's calculated may change every year.
- **Code that only looks the same.** If schools and employees both get 10% off, that's two decisions with the same number. One shared function couples them, and the day one of them changes, somebody adds a flag. Wait until the two have changed together before you combine them.
- **The distance between two modules.** Inside one class, parts that depend on each other cost very little. Between two teams, the same dependency takes a meeting for each change, and between two services, a release of both. The further apart two modules are, the looser the coupling between them should be.
- **What a boundary costs.** Each interface is one more thing to name, to read and to follow while you look for a bug. In a small program that one person maintains, a few functions in one file are enough.

**Try it:** the company wants to send an offer before a rental starts, with the total in it. What would the offer have to know about the free month in the first example, and what in the second?

## Explain it

Answer out loud before you open the points: **how do you decide what belongs in one module?**

<details>
<summary>What a good answer covers</summary>

- Code that changes for the same reason belongs in one module. That's high cohesion.
- The other modules should rely on what a module promises, and not on how it works inside. That's loose coupling.
- Two modules can be coupled without calling each other, for example when both contain the same rule.
- The version history shows which files change together, so you don't have to guess.
- Coupling costs more the further apart the modules are, such as in two teams or two services.
- A boundary has a cost too, and a small program needs few of them.

</details>
