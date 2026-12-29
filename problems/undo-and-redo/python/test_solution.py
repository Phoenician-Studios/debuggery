import unittest

from solution import History


class HistoryTest(unittest.TestCase):
    def test_undo_goes_back_and_redo_goes_forward(self):
        history = History("a", 10)
        history.change("b")
        history.change("c")
        history.undo()
        history.undo()
        self.assertEqual(history.current, "a")
        history.redo()
        self.assertEqual(history.current, "b")
        history.redo()
        self.assertEqual(history.current, "c")

    def test_does_nothing_when_there_is_nothing_to_undo_or_redo(self):
        history = History("a", 10)
        history.undo()
        history.redo()
        self.assertEqual(history.current, "a")
        history.change("b")
        history.redo()
        self.assertEqual(history.current, "b")

    def test_a_new_change_throws_away_what_could_be_redone(self):
        history = History("a", 10)
        history.change("b")
        history.undo()
        history.change("x")
        history.redo()
        self.assertEqual(history.current, "x")
        history.undo()
        self.assertEqual(history.current, "a")

    def test_an_empty_string_and_0_are_states_like_any_other(self):
        text = History("", 10)
        text.change("Hi")
        text.undo()
        self.assertEqual(text.current, "")

        zoom = History(1, 10)
        zoom.change(0)
        zoom.change(2)
        zoom.undo()
        self.assertEqual(zoom.current, 0)
        zoom.redo()
        self.assertEqual(zoom.current, 2)

    def test_keeps_only_the_latest_steps(self):
        history = History(0, 3)
        for state in range(1, 7):
            history.change(state)
        for _ in range(10):
            history.undo()
        self.assertEqual(history.current, 3)

    def test_two_editors_dont_share_a_history(self):
        first = History("a", 10)
        second = History("b", 10)
        first.change("a2")
        second.undo()
        self.assertEqual(second.current, "b")
        self.assertEqual(first.current, "a2")
