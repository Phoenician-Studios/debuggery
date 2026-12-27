> An **array** is an ordered collection of values. Each value has a position, called its **index**, and the first index is 0.

Most of the data that you work with comes as a list: search results, messages, the lines of an order. Before you do anything with one, you should know which type your language uses for it:

```in-language
kinds
```

## Reading and changing

This program keeps the temperatures of a few days. It corrects the second one, adds another at the end, and reads some of them back:

```in-language
reading
```

## Selecting and converting

Much everyday code takes one list and makes another, by keeping some of the items or by calculating a new value from each. This program picks the warm days out of four temperatures, and converts all of them to Fahrenheit:

```in-language
selecting
```

## Part of a list

To take out a part of a list, you say where it starts and where it stops. The item at the start is included, and the one at the end isn't. That's called a **half-open range**, and it's how you split a week into working days and a weekend:

```in-language
part
```

A half-open range has two advantages. Its length is simply the end minus the start, and the next range begins where this one ended, so no day is missing and none is counted twice.

Being one position too far or too short is an **off-by-one error**. It usually comes from `<=` where a loop needs `<`, or from adding 1 to the end of a range that didn't need it. When you work with positions, check the first and the last item by hand.

## Two variables, one list

When you assign a list to another variable, or pass it to a function, the list isn't copied. Both variables refer to the same one, so a change made through one of them is visible through the other. A café plans its shifts this way, and Tuesday's plan starts from Monday's:

```in-language
sharing
```

Cy should only work on Tuesday and is now on Monday's plan too, because there was only ever one list. Wednesday's plan started from a copy, so Monday stayed as it was.

A copy like this is **shallow**, which means that it's a new list with the same items. If the items are objects that can change, the original and the copy still share them.

## What changes the list

Because other code may use the same list, you should know which operations change it and which ones return a new one. If a list came from somewhere else, don't change it, because the code that gave it to you probably doesn't expect that. Sorting comes in both forms:

```in-language
changing
```

## Comparing

Two lists with the same items are still two lists. So there are two different questions: do both variables refer to the same list, and do the lists have the same contents?

```in-language
comparing
```

## A fixed number of items

Sometimes the number of items is known and never changes, such as the two coordinates of a place on a map, or a counter for each day of the week. Your language has something that says so:

```in-language
fixed
```

## What it costs

Reading an item by its position takes the same time however long the list is, and adding one at the end does too, on average. Inserting or removing at the front gets slower as the list grows, because every other item has to move. Searching for a value also gets slower, because the items are checked one by one.

```in-language
costs
```

## Explain it

```in-language
explaining
```
