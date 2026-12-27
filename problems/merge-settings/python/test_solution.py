import unittest

from solution import merge_settings


class MergeSettingsTest(unittest.TestCase):
    def test_changes_one_setting_and_keeps_the_rest(self):
        settings = merge_settings({"theme": "light", "wrap": True}, {"theme": "dark"})
        self.assertEqual(settings, {"theme": "dark", "wrap": True})

    def test_changing_part_of_a_group_keeps_the_rest_of_the_group(self):
        defaults = {"editor": {"fontSize": 14, "wrap": True}}
        settings = merge_settings(defaults, {"editor": {"fontSize": 18}})
        self.assertEqual(settings, {"editor": {"fontSize": 18, "wrap": True}})

    def test_groups_inside_groups_are_merged_too(self):
        defaults = {"editor": {"cursor": {"blink": True, "width": 1}, "wrap": True}}
        settings = merge_settings(defaults, {"editor": {"cursor": {"width": 2}}})
        self.assertEqual(
            settings, {"editor": {"cursor": {"blink": True, "width": 2}, "wrap": True}}
        )

    def test_a_list_replaces_the_old_list_instead_of_mixing_with_it(self):
        defaults = {"toolbar": ["bold", "italic", "link"]}
        self.assertEqual(merge_settings(defaults, {"toolbar": ["link"]}), {"toolbar": ["link"]})

    def test_null_and_a_group_can_replace_each_other(self):
        group = {"sync": {"hours": 1}}
        self.assertEqual(merge_settings(group, {"sync": None}), {"sync": None})
        self.assertEqual(merge_settings({"sync": None}, group), group)

    def test_a_setting_the_defaults_never_heard_of_is_kept(self):
        changes = {"beta": {"drawing": True}}
        self.assertEqual(merge_settings({}, changes), changes)

    def test_the_inputs_dont_change_now_or_later(self):
        defaults = {"editor": {"fontSize": 14}, "toolbar": ["bold"]}
        changes = {"editor": {"fontSize": 18}, "colors": ["red"]}
        settings = merge_settings(defaults, changes)
        settings["toolbar"].append("link")
        settings["colors"].append("blue")
        self.assertEqual(defaults, {"editor": {"fontSize": 14}, "toolbar": ["bold"]})
        self.assertEqual(changes, {"editor": {"fontSize": 18}, "colors": ["red"]})
