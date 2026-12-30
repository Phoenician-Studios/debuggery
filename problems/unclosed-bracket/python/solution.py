OPENER_FOR = {")": "(", "]": "[", "}": "{"}
OPENERS = set(OPENER_FOR.values())


def find_bad_bracket(text: str) -> int | None:
    open_brackets: list[tuple[str, int]] = []

    for index, character in enumerate(text):
        if character in OPENERS:
            open_brackets.append((character, index))
        elif character in OPENER_FOR:
            if not open_brackets:
                return index
            latest, _ = open_brackets.pop()
            if latest != OPENER_FOR[character]:
                return index

    if open_brackets:
        _, earliest = open_brackets[0]
        return earliest
    return None
