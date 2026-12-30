import unittest

from solution import fewest_vouchers


class FewestVouchersTest(unittest.TestCase):
    def test_uses_the_same_voucher_more_than_once(self):
        self.assertEqual(fewest_vouchers([5, 10, 20], 45), 3)
        self.assertEqual(fewest_vouchers([5], 20), 4)

    def test_returns_none_when_it_cant_be_paid_exactly(self):
        self.assertIsNone(fewest_vouchers([5, 10], 12))

    def test_the_biggest_voucher_is_not_always_part_of_the_answer(self):
        self.assertEqual(fewest_vouchers([1, 30, 40], 60), 2)
        self.assertEqual(fewest_vouchers([40, 30, 1], 60), 2)

    def test_finds_a_way_when_the_biggest_one_leads_nowhere(self):
        self.assertEqual(fewest_vouchers([2, 5], 6), 3)

    def test_paying_nothing_takes_nothing(self):
        self.assertEqual(fewest_vouchers([5, 10], 0), 0)
        self.assertEqual(fewest_vouchers([], 0), 0)

    def test_no_vouchers_at_all(self):
        self.assertIsNone(fewest_vouchers([], 10))

    def test_is_quick_for_large_amounts(self):
        self.assertEqual(fewest_vouchers([1, 7, 60, 250], 9999), 46)
