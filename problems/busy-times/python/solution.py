from collections.abc import Iterable
from dataclasses import dataclass


@dataclass(frozen=True)
class TimeRange:
    start: int
    end: int


def busy_times(meetings: Iterable[TimeRange]) -> list[TimeRange]:
    blocks: list[TimeRange] = []

    for meeting in sorted(meetings, key=lambda meeting: meeting.start):
        if not blocks or meeting.start > blocks[-1].end:
            blocks.append(meeting)
        else:
            current = blocks[-1]
            blocks[-1] = TimeRange(current.start, max(current.end, meeting.end))
    return blocks
