import unittest
from unittest.mock import Mock

from solution import once


class OnceTest(unittest.TestCase):
    def test_runs_the_setup_on_the_first_call_only(self):
        setup = Mock(return_value="connection")
        connect = once(setup)

        self.assertEqual(connect(), "connection")
        self.assertEqual(connect(), "connection")
        setup.assert_called_once()

    def test_nothing_runs_until_the_first_call(self):
        setup = Mock()
        once(setup)
        setup.assert_not_called()

    def test_setup_that_returns_none_still_runs_only_once(self):
        setup = Mock(return_value=None)
        start = once(setup)

        self.assertIsNone(start())
        self.assertIsNone(start())
        setup.assert_called_once()

    def test_setup_that_failed_is_tried_again_on_the_next_call(self):
        setup = Mock(side_effect=[ConnectionError("Database is starting"), "connection"])
        connect = once(setup)

        with self.assertRaises(ConnectionError):
            connect()
        self.assertEqual(connect(), "connection")
        self.assertEqual(connect(), "connection")
        self.assertEqual(setup.call_count, 2)

    def test_two_wrapped_functions_keep_separate_results(self):
        first = once(lambda: "first")
        second = once(lambda: "second")
        self.assertEqual(first(), "first")
        self.assertEqual(second(), "second")
