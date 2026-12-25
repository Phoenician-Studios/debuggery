Whole numbers in Python have no upper limit, so a count that doubles stays exact however large it gets:

```python
print("2**64:", 2**64)
print("Digits in 2**1000:", len(str(2**1000)))
```

```output
2**64: 18446744073709551616
Digits in 2**1000: 302
```

Very large numbers do take longer to add, because there are more digits to go through.

As a rough guide, plan with ten million simple steps a second in a plain loop. O(n²) with 10,000 items then takes about ten seconds. A loop that only compares numbers can be three times as fast as that, but most steps do more. Because plain loops are slow in Python, a better algorithm is worth a lot, and so is a built-in function that does the loop for you in C.
