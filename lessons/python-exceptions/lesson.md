> An **exception** is an object that is raised when something goes wrong, by Python or by your own code with `raise`. It stops the current function, and then each function that called it, until an `except` catches it. A **context manager** is an object used in a `with` statement. It sets something up before the block and cleans up after it, even if the block raises.

```python
def read_age(text):
    try:
        age = int(text)
    except ValueError:
        return "not a number"
    else:
        return f"{age} years"
    finally:
        print("read", text)


print(read_age("34"))
print(read_age("old"))
```

```output
read 34
34 years
read old
not a number
```

- `except` runs if the block raised an exception of that type.
- `else` runs if nothing was raised. Code that belongs after the risky line goes here, so that its own errors aren't caught by accident.
- `finally` always runs last, also after a `return`. Don't put a `return` in it, because that throws the exception away. Since Python 3.14, you get a `SyntaxWarning` if you do.

## Catch what you can handle

Name the exception you expect. `except Exception:` also catches your own mistakes, such as the `NameError` from a misspelled variable, and with `pass` it leaves no trace of them. A bare `except:` goes further. It catches `KeyboardInterrupt` and `SystemExit` too, so Ctrl+C may no longer stop the program.

If you can't handle an error, let it go on. If the caller would need to know too much to understand it, raise one of your own and keep the original with `from`:

```python
class SettingsError(Exception):
    """The settings can't be used."""


def port_from(settings):
    try:
        return int(settings["port"])
    except (KeyError, ValueError) as error:
        raise SettingsError("port is missing or isn't a number") from error


try:
    port_from({"port": "eighty"})
except SettingsError as error:
    print(error)
    print("because of:", repr(error.__cause__))
```

```output
port is missing or isn't a number
because of: ValueError("invalid literal for int() with base 10: 'eighty'")
```

## Ask first, or just try?

Python code often tries something and catches the error, instead of checking first. This is called **EAFP**, "easier to ask for forgiveness than permission". The other way is **LBYL**, "look before you leap".

Trying has an advantage when something can change between the check and the action. A file that exists when you check may be gone when you open it. If you just open it and catch `FileNotFoundError`, there's no gap.

## Cleaning up after a block

A file has to be closed, a lock released, and a transaction ended, also when something fails halfway. `with open(path) as file:` closes the file in every case. You can write a context manager of your own with two methods:

```python
class Step:
    def __init__(self, name):
        self.name = name

    def __enter__(self):
        print("start", self.name)
        return self

    def __exit__(self, error_type, error, traceback):
        print("end", self.name, "with an error" if error else "")


try:
    with Step("import") as step:
        raise ValueError(f"{step.name} found a bad row")
except ValueError as error:
    print("caught:", error)
```

```output
start import
end import with an error
caught: import found a bad row
```

`as step` gets what `__enter__` returns. `__exit__` runs in any case and is told about the exception. Afterward the exception goes on, unless `__exit__` returns a true value. That's rarely a good idea, because the error then disappears.

## Explain it

Answer out loud before you open the points: **what does `with` do that you'd otherwise write with `try` and `finally`, and which exceptions should you catch?**

<details>
<summary>What a good answer covers</summary>

- `with` calls `__enter__` before the block and `__exit__` after it, also after an exception or a `return`.
- The cleanup is written once, in the context manager, and nobody who uses it can forget it.
- Files, locks and database transactions are the usual examples.
- Catch the specific exception, in the place where you can do something about it.
- `except Exception:` and a bare `except:` hide mistakes. `raise ... from error` keeps the original cause visible.

</details>
