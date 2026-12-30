import time
import unittest

from solution import longest_without_repeat


class LongestWithoutRepeatTest(unittest.TestCase):
    def test_counts_the_whole_list_when_nothing_repeats(self):
        self.assertEqual(longest_without_repeat(["Drift", "Ember", "Coast"]), 3)

    def test_a_song_played_twice_in_a_row_ends_the_stretch(self):
        self.assertEqual(longest_without_repeat(["Drift", "Drift", "Drift"]), 1)

    def test_no_songs_gives_zero(self):
        self.assertEqual(longest_without_repeat([]), 0)

    def test_after_a_repeat_the_stretch_keeps_the_songs_that_came_after_the_first_copy(self):
        self.assertEqual(longest_without_repeat(["A", "B", "C", "B", "D", "E"]), 4)

    def test_a_copy_from_before_the_stretch_no_longer_matters(self):
        self.assertEqual(longest_without_repeat(["A", "B", "B", "A"]), 2)

    def test_the_longest_stretch_can_be_in_the_middle(self):
        self.assertEqual(longest_without_repeat(["A", "A", "B", "C", "D", "D", "A"]), 4)

    def test_handles_10000_songs_in_half_a_second(self):
        songs = [f"Song {i % 5_000}" for i in range(10_000)]
        start = time.perf_counter()
        self.assertEqual(longest_without_repeat(songs), 5_000)
        self.assertLess(time.perf_counter() - start, 0.5)
