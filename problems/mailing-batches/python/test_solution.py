import math
import unittest

from solution import to_batches


class ToBatchesTest(unittest.TestCase):
    def test_puts_what_is_left_over_in_a_smaller_last_batch(self):
        batches = to_batches(["ana", "bo", "cy", "dee", "eli"], 2)
        self.assertEqual(batches, [["ana", "bo"], ["cy", "dee"], ["eli"]])

    def test_makes_full_batches_when_the_list_divides_evenly(self):
        self.assertEqual(to_batches([1, 2, 3, 4], 2), [[1, 2], [3, 4]])

    def test_an_empty_list_gives_no_batches(self):
        self.assertEqual(to_batches([], 3), [])

    def test_a_size_larger_than_the_list_gives_one_batch(self):
        self.assertEqual(to_batches(["ana"], 10), [["ana"]])

    def test_the_list_passed_in_is_left_as_it_was(self):
        recipients = ["ana", "bo", "cy"]
        to_batches(recipients, 2)
        self.assertEqual(recipients, ["ana", "bo", "cy"])

    def test_a_size_of_zero_or_less_raises_an_exception(self):
        for size in (0, -1):
            with self.subTest(size=size), self.assertRaises(ValueError):
                to_batches([1, 2], size)

    def test_a_size_that_isnt_a_whole_number_raises_an_exception(self):
        for size in (2.5, math.nan):
            with self.subTest(size=size), self.assertRaises(TypeError):
                to_batches([1, 2, 3], size)
