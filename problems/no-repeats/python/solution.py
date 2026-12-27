from collections.abc import Sequence


def longest_without_repeat(songs: Sequence[str]) -> int:
    in_window: set[str] = set()
    start = 0
    longest = 0

    for song in songs:
        while song in in_window:
            in_window.remove(songs[start])
            start += 1
        in_window.add(song)
        longest = max(longest, len(in_window))
    return longest
