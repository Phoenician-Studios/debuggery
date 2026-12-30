An `OrderedDict` is a dictionary that can also change its order in O(1) time. `move_to_end` moves an entry to the end, and `popitem(last=False)` removes the first one. A normal dictionary keeps the order in which keys were added, but it has neither of the two.

If the values come from a function, `functools.lru_cache(maxsize=...)` puts a cache like this one around it.
