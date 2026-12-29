import unittest

from solution import find_route

LOOP = [
    ("Harbor", "Market"),
    ("Market", "Museum"),
    ("Museum", "Park"),
    ("Park", "Airport"),
    ("Airport", "Harbor"),
]


class FindRouteTest(unittest.TestCase):
    def test_finds_the_way_along_a_line(self):
        connections = [("Harbor", "Market"), ("Market", "Museum")]
        route = find_route(connections, "Harbor", "Museum")
        self.assertEqual(route, ["Harbor", "Market", "Museum"])

    def test_gives_none_when_the_stations_are_not_connected(self):
        connections = [("Harbor", "Market"), ("Airport", "Stadium")]
        self.assertIsNone(find_route(connections, "Harbor", "Airport"))

    def test_prefers_the_shorter_way_around_even_when_it_is_listed_last(self):
        self.assertEqual(find_route(LOOP, "Harbor", "Airport"), ["Harbor", "Airport"])
        self.assertEqual(find_route(LOOP, "Harbor", "Park"), ["Harbor", "Airport", "Park"])

    def test_trains_also_run_in_the_other_direction(self):
        route = find_route([("Harbor", "Market")], "Market", "Harbor")
        self.assertEqual(route, ["Market", "Harbor"])

    def test_when_youre_already_there_the_route_is_one_station(self):
        self.assertEqual(find_route(LOOP, "Park", "Park"), ["Park"])

    def test_a_circle_in_the_map_doesnt_keep_it_searching_forever(self):
        self.assertIsNone(find_route(LOOP, "Harbor", "Stadium"))
