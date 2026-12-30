> An **exception** is an object that Python raises when something goes wrong. It ends the current function, and then each function that called it, until an `except` catches it. A **context manager** is an object for a `with` statement, which sets something up before a block and cleans up after it, whatever happens in between.

Raising an error is easy. Deciding where to catch it takes more thought. If you catch too much, mistakes in your own code disappear without a trace. If you catch too little, one bad row stops an import that has been running for an hour.

This function reads an age that somebody typed into a form. It uses all four parts that a `try` can have:

```python
def read_age(text):
    try:
        age = int(text)
    except ValueError:
        return "not a number"
    else:
        return f"{age} years old"
    finally:
        print("Checked:", text)


print(read_age("34"))
print(read_age("old"))
```

```output
Checked: 34
34 years old
Checked: old
not a number
```

- **`except`** runs if the block raised an exception of that type.
- **`else`** runs if nothing was raised. Keep only the risky line in the `try`, and put the rest here. Then you don't catch an error from the rest by accident.
- **`finally`** runs last in every case, even after a `return`. Don't write a `return` in it, because that throws the exception away. Python 3.14 and later warn you about it.

## Catch what you can handle

Name the exception that you expect. `except Exception:` also catches your own mistakes, such as the `NameError` from a misspelled variable. If there's only a `pass` under it, nobody finds out. A bare `except:` catches even more, including the `KeyboardInterrupt` that Ctrl+C causes, so you may not be able to stop the program.

If a function can't do anything about an error, it should let it go on to its caller. Sometimes that caller would need to know too much to understand it. Then raise an error of your own, and keep the original with `from`, which is called **exception chaining**. This program reads the port of a server from its settings:

```python
class SettingsError(Exception):
    """The settings can't be used."""


def port_from(settings):
    try:
        return int(settings["port"])
    except (KeyError, ValueError) as error:
        raise SettingsError("The port is missing or isn't a number") from error


try:
    port_from({"port": "eighty"})
except SettingsError as error:
    print("Error:", error)
    print("Cause:", repr(error.__cause__))
```

```output
Error: The port is missing or isn't a number
Cause: ValueError("invalid literal for int() with base 10: 'eighty'")
```

The caller only has to know about `SettingsError`. Whoever investigates the problem still sees that the value was "eighty", because Python prints the cause together with the error.

## Check first, or just try?

There are two ways to deal with a file that may not exist. You can check first, which Python programmers call **LBYL**, "look before you leap". Or you can open it and catch the `FileNotFoundError`, which is **EAFP**, "easier to ask for forgiveness than permission". The second is the common style in Python.

The reason is more than style. Between the check and the opening, another program could delete the file, and then the check was worth nothing. That's a race condition. If you just open the file, there's no moment in between.

## Clean up after a block

A file has to be closed, a lock released and a transaction ended, even when something fails halfway. You could do that with `finally`, but then everyone who opens a file has to remember it. A context manager does it for them: `with open(path) as file:` closes the file in every case.

You can write your own with two methods. In this shop, an order and its items are saved together or not at all, so the context manager starts a transaction and decides how it ends:

```python
import sqlite3


class Transaction:
    def __init__(self, database):
        self.database = database

    def __enter__(self):
        self.database.execute("BEGIN")

    def __exit__(self, error_type, error, traceback):
        self.database.execute("ROLLBACK" if error else "COMMIT")


database = sqlite3.connect(":memory:", autocommit=True)
database.execute("CREATE TABLE orders (id INTEGER, customer TEXT)")

try:
    with Transaction(database):
        database.execute("INSERT INTO orders VALUES (1, 'Ana')")
        raise ValueError("The order has no items")
except ValueError as error:
    print("Error:", error)

print("Orders:", database.execute("SELECT * FROM orders").fetchall())
```

```output
Error: The order has no items
Orders: []
```

Python calls `__enter__` before the block and `__exit__` after it. `__exit__` is told about the exception, so it could roll back the order that had already been inserted. After that, the exception goes on to the `except`. If `__exit__` returned a true value, it would stop there, which you rarely want, because nobody would know that the order failed.

This version is kept short: if the `COMMIT` itself fails, the transaction stays open. In a project, use the context manager that your database library brings, because it covers such cases.

`with open(path) as file:` has a name after `as`. That's what `__enter__` returns.

## Explain it

Answer out loud before you open the points: **what does `with` do that you'd otherwise write with `try` and `finally`, and which exceptions should you catch?**

<details>
<summary>What a good answer covers</summary>

- `with` calls `__enter__` before the block and `__exit__` after it, even after an exception or a `return`.
- The cleanup is written once, in the context manager, and nobody who uses it can forget it.
- Files, locks and database transactions are the usual examples.
- Catch the specific exception, in the place where you can do something about it.
- `except Exception:` and a bare `except:` hide mistakes. `raise ... from error` keeps the original cause visible.

</details>
