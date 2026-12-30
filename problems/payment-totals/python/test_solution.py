import unittest

from solution import Charge, Failure, PaymentTotals, Refund, total_payments


class TotalPaymentsTest(unittest.TestCase):
    def test_adds_up_charges_and_refunds_separately(self):
        totals = total_payments([Charge("ch_1", 4000), Charge("ch_2", 2500), Refund("ch_1", 4000)])
        self.assertEqual(totals, PaymentTotals(received=6500, refunded=4000, failed=0))

    def test_a_day_without_events_adds_up_to_zero(self):
        self.assertEqual(total_payments([]), PaymentTotals(received=0, refunded=0, failed=0))

    def test_a_refund_for_part_of_a_charge_counts_only_that_part(self):
        totals = total_payments([Charge("ch_1", 4000), Refund("ch_1", 1500)])
        self.assertEqual(totals, PaymentTotals(received=4000, refunded=1500, failed=0))

    def test_failed_charges_are_counted_and_their_amounts_are_left_out(self):
        totals = total_payments(
            [Failure("ch_1", 9900, "card declined"), Failure("ch_2", 100, "card expired")]
        )
        self.assertEqual(totals, PaymentTotals(received=0, refunded=0, failed=2))
