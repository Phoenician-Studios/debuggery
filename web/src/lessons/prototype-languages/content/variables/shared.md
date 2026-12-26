> A **variable** is a name that stands for a value. The rest of your code uses that name to read the value and, unless you prevent it, to replace it.

Three questions tell you most of what you need to know about variables in a language: how you create one, how you stop it from being replaced, and when the type of its value is checked. The answers decide which mistakes you find while you're writing the code, and which ones only show up in production.

## Creating a variable

A theater counts its seats, and later adds ten more. The city stays the same, while the number of seats changes:

```in-language
creating
```

## Preventing reassignment

When a variable should keep its first value, say so in the code. Whoever reads it later then knows that no line further down replaces it.

That protects the variable, and not what's inside the value. If the value is a list that can grow, you can still add to it:

```in-language
reassigning
```

## When the type is checked

The **type** of a value says what it is and what you can do with it. You can add 1 to a number, for example, and turn a piece of text into capitals. What matters in practice is when you find out that a type is wrong.

Take a web form that asks for somebody's age. What arrives is text, even when it looks like a number, and your code wants to add 1 to it:

```in-language
checking
```

## Numbers

Two things about numbers cause mistakes that no error points out. Dividing one whole number by another may or may not drop the fraction, so find out what your language does. And most decimal fractions can't be stored exactly in binary, which is why 0.1 + 0.2 isn't quite 0.3. Count money in whole cents, or use a type made for decimals if your language has one.

```in-language
numbers
```

## When there's no value

Sometimes there's nothing to store. Languages have a special value for that, and you should check for it before you use a variable that can hold it. In this address book, Ana has no phone number:

```in-language
missing
```

## Explain it

Answer out loud before you open the points: **how do you stop a variable from being reassigned, and what doesn't that protect?**

```in-language
explaining
```
