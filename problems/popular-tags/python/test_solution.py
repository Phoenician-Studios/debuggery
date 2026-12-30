import unittest

from solution import popular_tags


class PopularTagsTest(unittest.TestCase):
    def test_puts_the_most_used_tag_first(self):
        tags = ["node", "css", "css", "git", "css", "node"]
        self.assertEqual(popular_tags(tags, 2), ["css", "node"])

    def test_returns_every_tag_when_there_are_fewer_than_the_limit(self):
        self.assertEqual(popular_tags(["css"], 5), ["css"])

    def test_no_tags_gives_an_empty_list(self):
        self.assertEqual(popular_tags([], 3), [])

    def test_tags_used_equally_often_are_in_alphabetical_order(self):
        self.assertEqual(popular_tags(["vue", "css", "node"], 3), ["css", "node", "vue"])
        self.assertEqual(popular_tags(["Vue", "css"], 2), ["css", "Vue"])
        tags = ["zebra", "éclair", "eggs"]
        self.assertEqual(popular_tags(tags, 3), ["éclair", "eggs", "zebra"])

    def test_ties_are_settled_before_the_list_is_cut_to_the_limit(self):
        self.assertEqual(popular_tags(["vue", "node", "css", "node"], 2), ["node", "css"])

    def test_a_tag_can_share_its_name_with_something_built_into_javascript(self):
        tags = ["constructor"] * 2 + ["css"] + ["__proto__"] * 3
        self.assertEqual(popular_tags(tags, 3), ["__proto__", "constructor", "css"])

    def test_counts_of_ten_and_more_still_sort_as_numbers(self):
        self.assertEqual(popular_tags(["css"] * 10 + ["git"] * 9, 2), ["css", "git"])
