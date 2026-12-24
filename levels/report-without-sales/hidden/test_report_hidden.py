import csv
import unittest

from report import daily_report


class ReportHiddenTest(unittest.TestCase):
    def test_reads_rows_straight_from_a_csv_file(self):
        rows = csv.DictReader(["item,status,cents", "bread,paid,380", "bread,open,380"])
        self.assertEqual(daily_report(rows), ["bread: €3.80", "Total: €3.80"])

    def test_a_day_with_only_refunds(self):
        rows = [{"item": "honey", "status": "refunded", "cents": "650"}]
        self.assertEqual(daily_report(rows), ["No sales today", "Total: €0.00"])
