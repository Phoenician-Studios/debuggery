import time
import unittest

from solution import busiest_stretch


class BusiestStretchTest(unittest.TestCase):
    def test_counts_the_visits_that_fall_close_together(self):
        self.assertEqual(busiest_stretch([10, 20, 30, 200], 60), 3)

    def test_no_visits_means_nobody_was_there(self):
        self.assertEqual(busiest_stretch([], 60), 0)

    def test_a_stretch_can_cross_from_one_hour_into_the_next(self):
        self.assertEqual(busiest_stretch([50, 55, 65, 70], 60), 4)

    def test_a_visit_exactly_at_the_far_edge_is_left_out(self):
        self.assertEqual(busiest_stretch([10, 70], 60), 1)
        self.assertEqual(busiest_stretch([10, 69], 60), 2)

    def test_visits_can_come_in_any_order(self):
        self.assertEqual(busiest_stretch([100, 20, 9, 110, 95], 30), 3)

    def test_two_people_can_arrive_in_the_same_minute(self):
        self.assertEqual(busiest_stretch([30, 30, 30], 1), 3)

    def test_the_list_you_pass_in_stays_as_it_was(self):
        visits = [90, 10, 50]
        busiest_stretch(visits, 60)
        self.assertEqual(visits, [90, 10, 50])

    def test_handles_20_000_visits_in_half_a_second(self):
        visits = [i * 7 % 720 for i in range(20_000)]
        start = time.perf_counter()
        busiest = busiest_stretch(visits, 60)
        took = time.perf_counter() - start
        self.assertEqual(busiest, 1_672)
        self.assertLess(took, 0.5)
