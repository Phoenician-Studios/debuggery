import time
import unittest

from solution import Post, Thread, build_threads


def post(post_id, reply_to=None):
    return Post(post_id, reply_to, post_id)


def outline(threads):
    """The shape of the threads with only the ids, such as "a(b(c) d)"."""
    return " ".join(
        f"{thread.post.id}({outline(thread.replies)})" if thread.replies else thread.post.id
        for thread in threads
    )


class BuildThreadsTest(unittest.TestCase):
    def test_puts_a_reply_under_the_post_it_answers(self):
        question = Post("a", None, "Which tent?")
        answer = Post("b", "a", "How cold will it get?")
        threads = build_threads([question, answer])
        self.assertEqual(threads, [Thread(question, [Thread(answer, [])])])

    def test_no_posts_gives_no_threads(self):
        self.assertEqual(build_threads([]), [])

    def test_replies_can_have_replies_and_every_level_keeps_its_order(self):
        posts = [post("a"), post("b", "a"), post("c", "b"), post("d", "a"), post("e")]
        self.assertEqual(outline(build_threads(posts)), "a(b(c) d) e")

    def test_a_reply_can_be_listed_before_the_post_it_answers(self):
        posts = [post("c", "b"), post("b", "a"), post("a")]
        self.assertEqual(outline(build_threads(posts)), "a(b(c))")

    def test_a_reply_to_a_deleted_post_moves_to_the_top_level_with_its_own_replies(self):
        posts = [post("a"), post("b", "deleted"), post("c", "b")]
        self.assertEqual(outline(build_threads(posts)), "a b(c)")

    def test_the_posts_you_pass_in_stay_as_they_were(self):
        posts = [post("a"), post("b", "a")]
        build_threads(posts)
        self.assertEqual(posts, [post("a"), post("b", "a")])

    def test_handles_20_000_posts_in_half_a_second(self):
        # Every reply answers one of the last 100 posts.
        posts = [
            post(str(i), str(19_900 + i % 100) if i < 19_900 else None) for i in range(20_000)
        ]
        start = time.perf_counter()
        threads = build_threads(posts)
        took = time.perf_counter() - start
        self.assertEqual(len(threads), 100)
        self.assertTrue(all(len(thread.replies) == 199 for thread in threads))
        self.assertLess(took, 0.5)
