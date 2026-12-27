import unittest

from solution import Page, fetch_all


def api(*pages):
    """Answers with the page at the cursor, and with the first one when there's none."""

    async def fetch_page(cursor):
        return pages[cursor or 0]

    return fetch_page


class FetchAllTest(unittest.IsolatedAsyncioTestCase):
    async def test_joins_the_items_from_every_page_in_order(self):
        fetch_page = api(Page(["a", "b"], 1), Page(["c", "d"], 2), Page(["e"], None))
        self.assertEqual(await fetch_all(fetch_page, 10), ["a", "b", "c", "d", "e"])

    async def test_one_page_is_fetched_once(self):
        cursors = []

        async def fetch_page(cursor):
            cursors.append(cursor)
            return Page([1, 2], None)

        self.assertEqual(await fetch_all(fetch_page, 10), [1, 2])
        self.assertEqual(cursors, [None])

    async def test_an_empty_page_in_the_middle_is_not_the_end(self):
        fetch_page = api(Page(["a"], 1), Page([], 2), Page(["b"], None))
        self.assertEqual(await fetch_all(fetch_page, 10), ["a", "b"])

    async def test_a_cursor_of_0_is_a_real_cursor(self):
        async def fetch_page(cursor):
            return Page(["newest"], 0) if cursor is None else Page(["oldest"], None)

        self.assertEqual(await fetch_all(fetch_page, 10), ["newest", "oldest"])

    async def test_exactly_max_pages_pages_is_allowed(self):
        fetch_page = api(Page(["a"], 1), Page(["b"], None))
        self.assertEqual(await fetch_all(fetch_page, 2), ["a", "b"])

    async def test_an_api_that_never_ends_is_stopped_at_the_page_limit(self):
        calls = 0

        async def endless(_cursor):
            nonlocal calls
            calls += 1
            # Far past the limit, let the loop end so the test can report what happened.
            return Page([calls], 7 if calls < 50 else None)

        with self.assertRaises(RuntimeError):
            await fetch_all(endless, 5)
        self.assertEqual(calls, 5)
