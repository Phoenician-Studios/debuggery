import unittest

from solution import find_bad_bracket


class FindBadBracketTest(unittest.TestCase):
    def test_returns_null_when_every_bracket_matches(self):
        self.assertIsNone(find_bad_bracket("sum(a[1], {b})"))

    def test_points_at_a_closing_bracket_of_the_wrong_kind(self):
        self.assertEqual(find_bad_bracket("sum(a[1)"), 7)

    def test_points_at_a_bracket_that_is_never_closed(self):
        self.assertEqual(find_bad_bracket("max(a, b"), 3)

    def test_text_without_brackets_is_fine_and_so_is_no_text(self):
        self.assertIsNone(find_bad_bracket("a + b"))
        self.assertIsNone(find_bad_bracket(""))

    def test_a_closing_bracket_with_nothing_open_is_the_problem(self):
        self.assertEqual(find_bad_bracket("a)"), 1)
        self.assertEqual(find_bad_bracket("(a))"), 3)

    def test_pairs_that_overlap_are_caught_where_they_cross(self):
        self.assertEqual(find_bad_bracket("([)]"), 2)

    def test_when_several_brackets_stay_open_the_earliest_one_is_reported(self):
        self.assertEqual(find_bad_bracket("({["), 0)
        self.assertEqual(find_bad_bracket("(a)[b{c"), 3)
