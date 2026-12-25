import unittest

from tickets import Ticket, add_dish


class TicketHiddenTest(unittest.TestCase):
    def test_two_dishes_on_one_ticket_have_notes_of_their_own(self):
        ticket = Ticket(table=1)
        add_dish(ticket, "burger")
        add_dish(ticket, "salad")
        self.assertEqual(ticket.lines, ["burger (with fries)", "salad"])

    def test_a_typed_note_stays_on_its_own_dish(self):
        ticket = Ticket(table=3, allergy="milk")
        add_dish(ticket, "salad", ["no onions"])
        add_dish(ticket, "salad")
        self.assertEqual(ticket.lines, ["salad (no onions, no milk)", "salad (no milk)"])

    def test_tickets_do_not_share_lines(self):
        first, second = Ticket(table=5), Ticket(table=6)
        add_dish(first, "salad")
        self.assertEqual(second.lines, [])
