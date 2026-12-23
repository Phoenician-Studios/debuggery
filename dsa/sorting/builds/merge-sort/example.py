from typing import NamedTuple


class Order(NamedTuple):
    customer: str
    minutes: int


def merge_sort(orders: list[Order]) -> list[Order]:
    if len(orders) <= 1:
        return orders
    middle = len(orders) // 2
    return merge(merge_sort(orders[:middle]), merge_sort(orders[middle:]))


def merge(left: list[Order], right: list[Order]) -> list[Order]:
    merged = []
    l = r = 0
    while l < len(left) and r < len(right):
        if left[l].minutes <= right[r].minutes:
            merged.append(left[l])
            l += 1
        else:
            merged.append(right[r])
            r += 1
    return merged + left[l:] + right[r:]


orders = [Order("Ana", 20), Order("Bo", 5), Order("Cy", 20), Order("Di", 10), Order("Eve", 5)]
print(", ".join(f"{customer} {minutes}" for customer, minutes in merge_sort(orders)))
