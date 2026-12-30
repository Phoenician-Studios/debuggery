`nonlocal` lets `run_once` assign to the variable of the function around it. Without it, Python treats `finished` as local to `run_once`, and the first call fails with an `UnboundLocalError`.

The record is a tuple with one item, `(setup(),)`. It's never `None`, whatever `setup` returns.

`functools.cache(setup)` does the same for a function without arguments. With either one, two threads that make the first call at the same moment can both run the setup. If that can happen, protect it with a `threading.Lock`.
