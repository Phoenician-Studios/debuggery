A linked list with a link to each end is already a queue. You add after the last node and take the first one. The other way around wouldn't work as well, because the last node doesn't know which one comes before it.

Pay attention to the moment when the queue becomes empty. If you clear `first` and forget `last`, the next item is attached to a node that has already left the queue, and the queue can't reach it.

Every add is fast, because nothing ever has to grow. But each item needs an object of its own, and a queue on an array is usually faster overall.
