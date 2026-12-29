> A **variable** is a name associated with a value. A program uses the name to read the value and, unless the variable is a constant, to assign a new one.

Variables look much the same in most languages. What differs is which mistakes the language catches for you, such as replacing a value that should stay the same, adding a number to a piece of text, or using a value that isn't there. Some languages report these before the program runs, and others only when it reaches that line, which may be in production.

## Creating a variable

This program describes a theater. A renovation adds ten seats, so the number of seats changes while the program runs:

```in-language
creating
```

## Types

Every value has a **type**, which determines the operations you can perform. Numbers can be multiplied, for example, and text can be converted to uppercase. A swimming app uses a few of the most common types to record who swam, how far, and whether they finished:

```in-language
types
```

## Preventing reassignment

If a variable should keep its first value, say so in the code. Readers then know that no later line assigns another one.

Reassigning a variable and mutating its value are two different things, however. **Reassigning** gives the variable another value, while **mutating** changes the contents of the value it already has. Preventing the first doesn't prevent the second, as this list of trees shows:

```in-language
reassigning
```

## Type checking

**Type checking** verifies that every operation gets a value of a type it can work with. A **statically typed** language does this before the program runs, and a **dynamically typed** one does it while the program is running.

The difference matters most when a value isn't the type you expected. A sign-up form, for example, sends a person's age as text, even though it looks like a number. This code works out how old they'll be next year:

```in-language
checking
```

## Numbers

Dividing one integer by another, such as 7 by 2, discards the fraction in some languages and keeps it in others. Most decimal fractions also have no exact binary representation, so 0.1 + 0.2 isn't exactly 0.3, and these small errors add up. For that reason, store money in whole cents, or use a decimal type if your language has one.

```in-language
numbers
```

## Missing values

Sometimes there is no value to store: a customer leaves a field empty, or a search finds nothing. Languages have a special value for this, which your code has to check for. In this address book, Ana has no phone number:

```in-language
missing
```

## Explain it

Answer out loud before you open the points: **what's the difference between reassigning a variable and mutating its value, and how do you prevent each of them?**

```in-language
explaining
```
