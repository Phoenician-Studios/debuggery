import unittest
from datetime import datetime

from reminders import Appointment, Scheduler, plan_reminders

EVA = Appointment("Eva", "555-0104", datetime(2027, 5, 3, 8, 15))
JON = Appointment("Jon", "555-0105", datetime(2027, 5, 4, 8, 15))


class RemindersHiddenTest(unittest.TestCase):
    def setUp(self):
        self.sent = []
        self.scheduler = Scheduler()

    def plan(self, appointments):
        plan_reminders(appointments, self.scheduler, lambda phone, text: self.sent.append(phone))

    def test_each_reminder_goes_out_once_on_its_own_day(self):
        self.plan(iter([EVA, JON]))
        self.scheduler.run_due(datetime(2027, 5, 2, 9, 0))
        self.assertEqual(self.sent, ["555-0104"])
        self.scheduler.run_due(datetime(2027, 5, 3, 9, 0))
        self.assertEqual(self.sent, ["555-0104", "555-0105"])

    def test_two_lists_planned_one_after_the_other(self):
        self.plan([EVA])
        self.plan([JON])
        self.scheduler.run_due(datetime(2027, 5, 9, 0, 0))
        self.assertEqual(self.sent, ["555-0104", "555-0105"])
