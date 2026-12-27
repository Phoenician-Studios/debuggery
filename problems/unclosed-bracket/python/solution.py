OPENER_FOR = {")": "(", "]": "[", "}": "{"}
OPENERS = set(OPENER_FOR.values())


def find_bad_bracket(text: str) -> int | None:
    open_brackets: list[tuple[str, int]] = []

    for position, character in enumerate(text):
        if character in OPENERS:
            open_brackets.append((character, position))
        elif character in OPENER_FOR:
            if not open_brackets:
                return position
            latest, _ = open_brackets.pop()
            if latest != OPENER_FOR[character]:
                return position

    if open_brackets:
        _, earliest = open_brackets[0]
        return earliest
    return None
