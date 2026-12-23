class Stack[T]:
    def __init__(self) -> None:
        self._items: list[T] = []

    @property
    def is_empty(self) -> bool:
        return not self._items

    def push(self, item: T) -> None:
        self._items.append(item)

    def pop(self) -> T:
        top = self.peek()
        self._items.pop()
        return top

    def peek(self) -> T:
        if self.is_empty:
            raise IndexError("The stack is empty")
        return self._items[-1]


CLOSES = {")": "(", "]": "[", "}": "{"}


def is_balanced(text: str) -> bool:
    open_brackets = Stack[str]()
    for character in text:
        if character in "([{":
            open_brackets.push(character)
        opener = CLOSES.get(character)
        if opener and (open_brackets.is_empty or open_brackets.pop() != opener):
            return False
    return open_brackets.is_empty


for text in ["f(a[0])", "(]", "(()", ")"]:
    print(f"{text} is {'balanced' if is_balanced(text) else 'not balanced'}")
