import unittest

from tickets import Ticket, add_dish


class TicketTest(unittest.TestCase):
    def test_a_table_only_gets_its_own_notes(self):
        table_4 = Ticket(table=4, allergy="nuts")
        table_7 = Ticket(table=7)

        add_dish(table_4, "burger")
        add_dish(table_7, "tomato soup")

        self.assertEqual(table_4.lines, ["burger (with fries, no nuts)"])
        self.assertEqual(table_7.lines, ["tomato soup (with bread)"])

    def test_keeps_the_note_the_server_typed(self):
        ticket = Ticket(table=2)
        add_dish(ticket, "burger", ["well done"])
        self.assertEqual(ticket.lines, ["burger (well done, with fries)"])


if __name__ == "__main__":
    unittest.main()
