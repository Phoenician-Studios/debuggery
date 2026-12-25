import unittest

from report import daily_report


class ReportTest(unittest.TestCase):
    def test_lists_the_sales_and_their_total(self):
        rows = [
            {"item": "honey", "status": "paid", "cents": "650"},
            {"item": "candles", "status": "refunded", "cents": "1200"},
            {"item": "jam", "status": "paid", "cents": "425"},
        ]
        self.assertEqual(daily_report(rows), ["honey: €6.50", "jam: €4.25", "Total: €10.75"])

    def test_a_day_without_sales(self):
        self.assertEqual(daily_report([]), ["No sales today", "Total: €0.00"])


if __name__ == "__main__":
    unittest.main()
