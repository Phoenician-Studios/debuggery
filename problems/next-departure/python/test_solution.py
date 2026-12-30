import unittest
from collections.abc import Sequence

from solution import next_departure


class CountingList(Sequence):
    """Counts how often somebody looks at one of its items."""

    def __init__(self, items):
        self.items = items
        self.looks = 0

    def __getitem__(self, index):
        self.looks += 1
        return self.items[index]

    def __len__(self):
        return len(self.items)


class NextDepartureTest(unittest.TestCase):
    def test_finds_the_first_one_after_a_moment_in_between(self):
        self.assertEqual(next_departure([15, 30, 45, 60], 31), 45)
        self.assertEqual(next_departure([15, 30, 45, 60], 0), 15)

    def test_returns_none_when_no_departure_is_left(self):
        self.assertIsNone(next_departure([15, 30, 45, 60], 61))

    def test_a_departure_at_that_very_minute_counts(self):
        self.assertEqual(next_departure([15, 30, 45, 60], 30), 30)
        self.assertEqual(next_departure([15, 30, 45, 60], 60), 60)
        self.assertEqual(next_departure([20, 20, 20, 50], 20), 20)

    def test_works_for_an_empty_list_and_a_list_of_one(self):
        self.assertIsNone(next_departure([], 5))
        self.assertEqual(next_departure([10], 5), 10)
        self.assertEqual(next_departure([10], 10), 10)
        self.assertIsNone(next_departure([10], 11))

    def test_finds_every_departure_wherever_it_is_in_the_list(self):
        departures = [i * 10 for i in range(33)]
        for departure in departures:
            with self.subTest(departure=departure):
                self.assertEqual(next_departure(departures, departure), departure)
                self.assertEqual(next_departure(departures, departure - 1), departure)

    def test_looks_at_only_a_few_departures(self):
        departures = CountingList(range(1000))
        self.assertEqual(next_departure(departures, 700), 700)
        self.assertLessEqual(departures.looks, 30)
