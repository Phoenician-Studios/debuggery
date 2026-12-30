import unittest

from solution import Row, Sale, SalesTable, sales_table


class SalesTableTest(unittest.TestCase):
    def test_puts_each_amount_in_the_column_of_its_month(self):
        table = sales_table(
            [
                Sale("Lamp", "2027-01", 4000),
                Sale("Lamp", "2027-02", 5000),
                Sale("Rug", "2027-02", 9000),
            ]
        )
        self.assertEqual(table.months, ["2027-01", "2027-02"])
        self.assertEqual(table.rows, [Row("Lamp", [4000, 5000]), Row("Rug", [0, 9000])])

    def test_adds_up_several_sales_in_the_same_month(self):
        table = sales_table([Sale("Lamp", "2027-01", 4000)] * 3)
        self.assertEqual(table.rows, [Row("Lamp", [12000])])

    def test_months_are_in_order_whatever_order_the_sales_are_in(self):
        table = sales_table(
            [
                Sale("Lamp", "2027-02", 2),
                Sale("Lamp", "2026-11", 11),
                Sale("Lamp", "2027-01", 1),
            ]
        )
        self.assertEqual(table.months, ["2026-11", "2027-01", "2027-02"])
        self.assertEqual(table.rows, [Row("Lamp", [11, 1, 2])])

    def test_products_keep_the_order_they_first_appear_in(self):
        products = ["Rug", "Lamp", "Rug", "Chair"]
        table = sales_table([Sale(product, "2027-01", 1) for product in products])
        self.assertEqual([row.product for row in table.rows], ["Rug", "Lamp", "Chair"])

    def test_no_sales_give_an_empty_table(self):
        self.assertEqual(sales_table([]), SalesTable([], []))

    def test_a_product_can_have_any_name(self):
        table = sales_table([Sale("constructor", "2027-01", 5)])
        self.assertEqual(table.rows, [Row("constructor", [5])])
