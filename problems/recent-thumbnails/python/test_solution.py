import unittest

from solution import RecentCache


class RecentCacheTest(unittest.TestCase):
    def test_gives_back_what_you_stored(self):
        cache = RecentCache(2)
        cache.set("beach", "blue")
        self.assertEqual(cache.get("beach"), "blue")
        self.assertIsNone(cache.get("forest"))

    def test_evicts_the_value_that_has_gone_unused_the_longest(self):
        cache = RecentCache(2)
        cache.set("beach", "blue")
        cache.set("forest", "green")
        cache.set("city", "gray")
        self.assertIsNone(cache.get("beach"))
        self.assertEqual(cache.get("forest"), "green")
        self.assertEqual(cache.get("city"), "gray")

    def test_reading_a_value_counts_as_using_it(self):
        cache = RecentCache(2)
        cache.set("a", 1)
        cache.set("b", 2)
        cache.get("a")
        cache.set("c", 3)
        self.assertEqual(cache.get("a"), 1)
        self.assertIsNone(cache.get("b"))

    def test_replacing_a_value_counts_as_using_it(self):
        cache = RecentCache(2)
        cache.set("a", 1)
        cache.set("b", 2)
        cache.set("a", 10)
        cache.set("c", 3)
        self.assertEqual(cache.get("a"), 10)
        self.assertIsNone(cache.get("b"))

    def test_replacing_a_value_doesnt_evict_another_one(self):
        cache = RecentCache(2)
        cache.set("a", 1)
        cache.set("b", 2)
        cache.set("b", 20)
        self.assertEqual(cache.get("a"), 1)
        self.assertEqual(cache.get("b"), 20)

    def test_looking_for_something_that_isnt_there_changes_nothing(self):
        cache = RecentCache(1)
        cache.set("a", 1)
        cache.get("b")
        self.assertEqual(cache.get("a"), 1)

    def test_zero_is_a_value_like_any_other(self):
        cache = RecentCache(2)
        cache.set("a", 0)
        cache.set("b", 2)
        self.assertEqual(cache.get("a"), 0)
        cache.set("c", 3)
        self.assertEqual(cache.get("a"), 0)

    def test_keeps_the_right_values_through_100_000_calls(self):
        cache = RecentCache(1_000)
        for i in range(49_998):
            cache.set(f"photo {i}", i)
            cache.get("photo 0")
        self.assertEqual(cache.get("photo 0"), 0)
        self.assertEqual(cache.get("photo 49997"), 49_997)
        self.assertEqual(cache.get("photo 48999"), 48_999)
        self.assertIsNone(cache.get("photo 48998"))
