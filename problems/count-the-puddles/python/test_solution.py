import unittest

from solution import count_puddles


class CountPuddlesTest(unittest.TestCase):
    def test_counts_two_puddles_of_different_shapes(self):
        self.assertEqual(count_puddles(["~~..", "~..~", "...~"]), 2)

    def test_a_dry_floor_has_none(self):
        self.assertEqual(count_puddles(["...", "..."]), 0)

    def test_touching_at_a_corner_isnt_enough(self):
        self.assertEqual(count_puddles(["~.", ".~"]), 2)

    def test_a_puddle_can_bend_back_on_itself(self):
        self.assertEqual(count_puddles(["~.~", "~.~", "~~~"]), 1)
        self.assertEqual(count_puddles(["~~~", "..~", "~~~", "~..", "~~~"]), 1)

    def test_the_end_of_a_row_doesnt_touch_the_start_of_the_next(self):
        self.assertEqual(count_puddles(["..~", "~.."]), 2)

    def test_an_empty_plan_has_none(self):
        self.assertEqual(count_puddles([]), 0)
        self.assertEqual(count_puddles(["", ""]), 0)

    def test_copes_with_a_whole_floor_under_water(self):
        self.assertEqual(count_puddles(["~" * 400] * 250), 1)
