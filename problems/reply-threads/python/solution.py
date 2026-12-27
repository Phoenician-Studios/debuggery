from collections.abc import Iterable
from dataclasses import dataclass, field


@dataclass(frozen=True)
class Post:
    id: str
    reply_to: str | None
    text: str


@dataclass(frozen=True)
class Thread:
    post: Post
    replies: list[Thread] = field(default_factory=list)


def build_threads(posts: Iterable[Post]) -> list[Thread]:
    by_id = {post.id: Thread(post) for post in posts}
    top_level: list[Thread] = []

    for thread in by_id.values():
        reply_to = thread.post.reply_to
        parent = None if reply_to is None else by_id.get(reply_to)
        siblings = top_level if parent is None else parent.replies
        siblings.append(thread)
    return top_level
