import unittest

from solution import Announcer


class AnnouncerTest(unittest.TestCase):
    def setUp(self):
        self.heard = []
        self.station = Announcer()

    def test_everyone_listening_hears_an_announcement_in_order(self):
        self.station.listen(lambda message: self.heard.append(f"banner: {message}"))
        self.station.listen(lambda message: self.heard.append(f"log: {message}"))
        self.station.announce("Platform 4")
        self.assertEqual(self.heard, ["banner: Platform 4", "log: Platform 4"])

    def test_after_stopping_a_listener_hears_nothing_more(self):
        stop = self.station.listen(self.heard.append)
        self.station.announce("Platform 4")
        stop()
        self.station.announce("Platform 5")
        self.assertEqual(self.heard, ["Platform 4"])

    def test_an_announcement_with_nobody_listening_is_fine(self):
        self.station.announce("Hello?")

    def test_a_listener_that_stops_itself_doesnt_make_the_next_one_miss_out(self):
        def once(_message):
            self.heard.append("once")
            stop()

        stop = self.station.listen(once)
        self.station.listen(lambda _message: self.heard.append("always"))
        self.station.announce("First")
        self.station.announce("Second")
        self.assertEqual(self.heard, ["once", "always", "always"])

    def test_a_listener_removed_during_an_announcement_still_hears_that_one(self):
        self.station.listen(lambda _message: stop_log())
        stop_log = self.station.listen(self.heard.append)
        self.station.announce("First")
        self.station.announce("Second")
        self.assertEqual(self.heard, ["First"])

    def test_stopping_twice_only_removes_one_listener(self):
        stop = self.station.listen(lambda _message: self.heard.append("banner"))
        self.station.listen(lambda _message: self.heard.append("log"))
        stop()
        stop()
        self.station.announce("Platform 4")
        self.assertEqual(self.heard, ["log"])

    def test_the_same_function_added_twice_is_two_listeners(self):
        listener = self.heard.append
        stop = self.station.listen(listener)
        self.station.listen(listener)
        self.station.announce("Platform 4")
        self.assertEqual(len(self.heard), 2)
        stop()
        self.station.announce("Platform 5")
        self.assertEqual(len(self.heard), 3)

    def test_a_listener_added_during_an_announcement_waits_for_the_next_one(self):
        def pass_on(_message):
            stop()
            self.station.listen(self.heard.append)

        stop = self.station.listen(pass_on)
        self.station.announce("First")
        self.assertEqual(self.heard, [])
        self.station.announce("Second")
        self.assertEqual(self.heard, ["Second"])

    def test_stations_dont_share_their_listeners(self):
        self.station.listen(self.heard.append)
        Announcer().announce("Platform 4")
        self.assertEqual(self.heard, [])
