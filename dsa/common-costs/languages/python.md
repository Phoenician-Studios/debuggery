Python's whole numbers never overflow, so a count that doubles stays right however large it gets.

```python
print(2**64)
print(len(str(2**1000)))
```

```output
18446744073709551616
302
```

That second line is the number of digits in 2¹⁰⁰⁰. Very large numbers do make each addition slower, because there's more to add.

As a rough guide, expect something like ten million simple steps a second in a plain loop, about a tenth of what Java or JavaScript manage. O(n²) with 10,000 items then takes around ten seconds. In Python it pays even more to find a better algorithm, or to let a built-in function do the loop.
