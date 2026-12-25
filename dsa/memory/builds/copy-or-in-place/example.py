def reversed_copy(items: list[str]) -> list[str]:
    copy = []
    for i in range(len(items) - 1, -1, -1):
        copy.append(items[i])
    return copy


def reverse_in_place(items: list[str]) -> None:
    left, right = 0, len(items) - 1
    while left < right:
        held = items[left]
        items[left] = items[right]
        items[right] = held
        left += 1
        right -= 1


letters = ["a", "b", "c", "d"]
copy = reversed_copy(letters)
print(f"New list: {' '.join(copy)}, room for {len(copy)} more items")
reverse_in_place(letters)
print(f"In place: {' '.join(letters)}, room for 1 more item")
