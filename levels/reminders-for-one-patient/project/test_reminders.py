import unittest
from datetime import datetime

from reminders import Appointment, Scheduler, plan_reminders

ANA = Appointment("Ana", "555-0101", datetime(2027, 3, 9, 9, 0))
BO = Appointment("Bo", "555-0102", datetime(2027, 3, 9, 10, 30))
IDA = Appointment("Ida", "555-0103", datetime(2027, 3, 10, 14, 0))


class RemindersTest(unittest.TestCase):
    def test_every_patient_gets_their_own_reminder(self):
        sent = []
        scheduler = Scheduler()
        plan_reminders([ANA, BO, IDA], scheduler, lambda phone, text: sent.append((phone, text)))

        scheduler.run_due(datetime(2027, 3, 8, 12, 0))

        self.assertEqual(
            sent,
            [
                ("555-0101", "Hi Ana, see you tomorrow at 09:00."),
                ("555-0102", "Hi Bo, see you tomorrow at 10:30."),
            ],
        )


if __name__ == "__main__":
    unittest.main()
