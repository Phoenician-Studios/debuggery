import unittest

from solution import Task, plan_order


class PlanOrderTest(unittest.TestCase):
    def assert_works(self, tasks):
        """Checks that every task is there once, after everything it waits for."""
        order = plan_order(tasks)
        self.assertCountEqual(order, [task.name for task in tasks])
        for task in tasks:
            for earlier in task.after:
                self.assertLess(order.index(earlier), order.index(task.name))

    def test_puts_each_task_after_the_one_it_waits_for(self):
        order = plan_order(
            [Task("load van", ["pack boxes"]), Task("pack boxes", ["buy tape"]), Task("buy tape")]
        )
        self.assertEqual(order, ["buy tape", "pack boxes", "load van"])

    def test_raises_an_exception_if_two_tasks_wait_for_each_other(self):
        with self.assertRaises(ValueError):
            plan_order([Task("clean", ["paint"]), Task("paint", ["clean"])])

    def test_no_tasks_gives_an_empty_plan(self):
        self.assertEqual(plan_order([]), [])

    def test_two_tasks_can_wait_for_the_same_one(self):
        self.assert_works(
            [
                Task("hand over keys", ["clean", "load van"]),
                Task("clean", ["pack boxes"]),
                Task("load van", ["pack boxes"]),
                Task("pack boxes"),
            ]
        )

    def test_a_task_that_waits_for_one_thing_can_still_come_last(self):
        self.assert_works(
            [
                Task("drive", ["load van"]),
                Task("load van", ["pack boxes", "rent van"]),
                Task("pack boxes"),
                Task("rent van"),
            ]
        )

    def test_finds_a_circle_that_starts_further_along(self):
        with self.assertRaises(ValueError):
            plan_order(
                [
                    Task("drive", ["clean"]),
                    Task("clean", ["paint"]),
                    Task("paint", ["move sofa"]),
                    Task("move sofa", ["clean"]),
                ]
            )

    def test_names_a_task_that_is_waited_for_and_not_on_the_list(self):
        with self.assertRaisesRegex(ValueError, "rent van"):
            plan_order([Task("load van", ["rent van"])])

    def test_handles_a_chain_of_1000_tasks(self):
        tasks = [Task(f"task {i}", [f"task {i + 1}"]) for i in range(999)] + [Task("task 999")]
        self.assertEqual(plan_order(tasks), [f"task {i}" for i in reversed(range(1000))])
