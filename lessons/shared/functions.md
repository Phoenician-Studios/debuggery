> A **function** is a reusable block of code that performs a task. It gets its input through **parameters** and can return a result.

A good function lets the reader skip its details. If the name says what it does, you only open the function when you need to know how. It also gives a rule a single home, so when the rule changes, you change one place.

## Parameters and arguments

A restaurant's website adds a tip to the bill. It counts in whole cents, because a floating-point number can't store an amount such as 0.10 exactly:

```in-language
calling
```

The names in the declaration are the **parameters**. The values that you pass in a call are the **arguments**.

## Optional arguments

If most guests leave 10 percent, the caller shouldn't have to say so every time. The function can fill in a value that the caller leaves out:

```in-language
optional
```

## Any number of arguments

Some functions work with as many values as the caller has. A table in a restaurant, for example, can order any number of dishes:

```in-language
many
```

## What a function can change

Passing an argument works like assigning it to a new variable. If the argument is an object or a list, it isn't copied, and the parameter refers to the same one as the caller's variable. This function tries three changes, so that you can see which of them reach the caller:

```in-language
changing
```

- The caller still has 1, because assigning 99 changed only the function's own variable.
- Bo was added to the list that both sides refer to, so the caller sees Bo.
- The last assignment made the function's own variable refer to a new list. Cy is in that one, so the caller never sees Cy.

```in-language
passing
```

A caller seldom expects their list to change. Return a new one instead, or say in the function's name that it changes what it's given.

## Functions as values

Sometimes the part that varies isn't a number or a string but a piece of behavior: how to sort, which items to keep, or what to do when somebody presses a button. You can pass a function for that. It's called a **callback**, and a function that takes or returns another one is a **higher-order function**.

```in-language
values
```

## What a function can use

Besides its parameters, a function can use variables that are declared outside it. A shop calculates its prices with a discount that's stored that way, and changes the discount between two calls:

```in-language
outside
```

The same call gave two results, because the function reads the variable each time it runs. That makes a function harder to test and to understand, since the call alone doesn't tell you what it depends on.

A change that a function makes outside itself, such as adding to the caller's list, is called a **side effect**. A function that only uses its parameters and has no side effects is called a **pure function**. The same arguments always give the same result, so prefer this kind when you have the choice.

```in-language
scope
```

## Explain it

```in-language
explaining
```
