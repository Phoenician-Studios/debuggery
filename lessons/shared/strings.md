> A **string** is a sequence of characters that represents text. In TypeScript, Java and Python, strings are **immutable**, which means that no method can change a string after it has been created.

Methods that seem to change a string, such as the one that converts text to uppercase, return a new string and leave the original as it was. If you forget to store the result, the code looks right, does nothing, and reports no error. This program removes the spaces around a street name that somebody typed into a form, and it takes two attempts:

```in-language
immutable
```

The first call returned a clean string, but the program never stored it, so the variable still holds the original. The second attempt assigns the result to the variable.

In return for this small inconvenience, you can pass a string to any function, or use it as a key, and be sure that its text stays the same.

## Common operations

A line from a file with the names of three trees is enough to show the operations you'll use most:

```in-language
operations
```

Each character has an **index**, which is its position in the string, counted from 0. A part of a string is called a **substring**. To take one out, you say at which index it starts and at which it stops, and the character at the second index isn't included. That's why the length of the substring is simply the end minus the start, which is 9 − 4 here.

## Formatting

Joining strings with `+` is called **concatenation**. A sentence that alternates between text and values is hard to read when you write it that way. Each language also has a way to write it as one string, with every value in its place. You can also choose how a number looks, such as how many digits follow the decimal point:

```in-language
formatting
```

## Comparing

Two strings are equal if they have the same characters in the same order. Uppercase and lowercase letters are different characters, so a quiz that expects "oak" has to decide what to do with "OAK":

```in-language
comparing
```

## Sorting

Every character has a number, and strings are sorted by those numbers unless you ask for something else. The capital letters from A to Z come first, then the lowercase ones, and accented letters such as É come after both. In a list that people read, nobody would look for "Émile" after "Zoe":

```in-language
sorting
```

## Converting to a number

Whatever people type into a form reaches your code as text, even if it looks like a number. Before you calculate with it, convert it, and decide what your program does with text that isn't a number:

```in-language
converting
```

## Building a long string

Because a string can't change, adding a piece to it means creating a new string. If a loop copies all of the text so far each time it adds a piece, building a string from n pieces takes O(n²) work. Collect the pieces first and join them once, which takes O(n):

```in-language
building
```

## Length and characters

The length of a string isn't always the number of characters that a person sees. Unicode gives every letter and symbol a number, called its **code point**, and a string's length counts code points or the units that store them. An emoji can therefore count as several, and so can a flag:

```in-language
length
```

This matters when you limit the length of a message. If you cut it at a fixed index, you can cut an emoji or a flag in half, and the reader sees something else.

## Explain it

Answer out loud before you open the points: **what does it mean that a string is immutable, and when does that cost you something?**

```in-language
explaining
```
