With `deque(maxlen=limit)`, the undo stack removes its oldest state by itself: if it's full and a state is added at the end, the one at the front is removed. A deque adds and removes items at both ends in O(1) time, so `change` takes O(1) time too, even if the history is full. In a list, `pop(0)` would move all the others.

`if self._past` checks whether the stack has any states. An empty string or 0 in it still counts as a state.
