import unittest

from solution import TimeRange, busy_times


class BusyTimesTest(unittest.TestCase):
    def test_joins_meetings_that_overlap_and_keeps_the_others_apart(self):
        meetings = [TimeRange(540, 615), TimeRange(600, 660), TimeRange(780, 810)]
        self.assertEqual(busy_times(meetings), [TimeRange(540, 660), TimeRange(780, 810)])

    def test_puts_the_blocks_in_order(self):
        meetings = [TimeRange(780, 810), TimeRange(540, 600)]
        self.assertEqual(busy_times(meetings), [TimeRange(540, 600), TimeRange(780, 810)])

    def test_an_empty_calendar_has_no_busy_times(self):
        self.assertEqual(busy_times([]), [])

    def test_meetings_that_touch_become_one_block(self):
        meetings = [TimeRange(540, 600), TimeRange(600, 660)]
        self.assertEqual(busy_times(meetings), [TimeRange(540, 660)])

    def test_a_short_meeting_inside_a_long_one_doesnt_shorten_the_block(self):
        meetings = [TimeRange(540, 720), TimeRange(560, 590), TimeRange(700, 730)]
        self.assertEqual(busy_times(meetings), [TimeRange(540, 730)])

    def test_early_and_late_times_sort_as_numbers(self):
        meetings = [TimeRange(1000, 1030), TimeRange(60, 90)]
        self.assertEqual(busy_times(meetings), [TimeRange(60, 90), TimeRange(1000, 1030)])

    def test_the_meetings_passed_in_are_left_as_they_were(self):
        meetings = [TimeRange(600, 660), TimeRange(540, 615)]
        busy_times(meetings)
        self.assertEqual(meetings, [TimeRange(600, 660), TimeRange(540, 615)])
