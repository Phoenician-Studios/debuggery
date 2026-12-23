A linked list with a link to each end is already a queue. Add after the last node and take the first one. Take from the head and never from the tail, because the tail doesn't know which node comes before it.

Watch the moment the queue becomes empty. If you forget to clear `last` along with `first`, the next item is attached to a node that's no longer in the queue, and it disappears.

Every add is quick, with no pauses for growing. Each item costs an extra object, and an array-based queue is usually faster overall.
