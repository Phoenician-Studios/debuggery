A dynamic array keeps some empty room. When it runs out, it moves everything to a larger block. So most adds take one step, and now and then one takes n.

If each new block is twice the size, a thousand adds copy 1,023 items in total, about one for each add. That's called amortized O(1): spread over many adds, each one is cheap. It's a promise about the total, with no luck involved.

Growing by one slot each time copies everything on every add. The total is about half a million, and adding is O(n).

The slow one still happens. If a single pause of a few milliseconds is a problem, say in a game, make room up front.
