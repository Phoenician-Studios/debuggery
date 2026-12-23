def one_half(n: int) -> int:
    return 1 if n <= 1 else 1 + one_half(n // 2)


def two_halves(n: int) -> int:
    return 1 if n <= 1 else 1 + two_halves(n // 2) + two_halves(n // 2)


def two_one_less(n: int) -> int:
    return 1 if n == 0 else 1 + two_one_less(n - 1) + two_one_less(n - 1)


print(f"One call on half of 16: {one_half(16)} calls")
print(f"Two calls on halves of 16: {two_halves(16)} calls")
print(f"Two calls on one less than 10: {two_one_less(10)} calls")
