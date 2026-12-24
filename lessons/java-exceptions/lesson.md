> An **exception** is an object that signals that a method couldn't do its job. Throwing one stops the method, and control goes up the call stack to the nearest `catch` that accepts its type.

Everything that can be thrown is a `Throwable`, and it comes in two branches. An `Error`, such as `OutOfMemoryError`, is a problem with the JVM that a program normally can't fix, so you don't catch it. An `Exception` is one of two kinds, and the compiler makes you deal with the first.

- **Checked** ones, such as `IOException`, are for things that go wrong in a correct program: a missing file, a dropped connection. You have to catch them or declare them with `throws`.
- **Unchecked** ones extend `RuntimeException`. They're mostly for mistakes in the code, such as a null where there shouldn't be one.

Most modern Java code, Spring included, uses unchecked exceptions for nearly everything.

## try-with-resources

Files and connections have to be closed even when something fails halfway. Put them in the parentheses after `try`, and Java calls `close` for you. This is called **try-with-resources**, and it works with every class that implements `AutoCloseable`.

```java
record Door(String name) implements AutoCloseable {
    Door {
        IO.println("open " + name);
    }

    @Override
    public void close() {
        IO.println("close " + name);
    }
}

void main() {
    try (var outer = new Door("outer"); var inner = new Door("inner")) {
        IO.println("inside, past " + outer.name() + " and " + inner.name());
        throw new IllegalStateException("the lights went out");
    } catch (IllegalStateException e) {
        IO.println("caught: " + e.getMessage());
    } finally {
        IO.println("finally");
    }
}
```

```output
open outer
open inner
inside, past outer and inner
close inner
close outer
caught: the lights went out
finally
```

They close in the reverse of the order they were opened, before the `catch` block runs. If `close` throws as well, the first exception is the one you catch, and the second is attached to it as a **suppressed** exception. A `finally` block that closes by hand would lose the first one.

## Keep the cause

Turning a low-level exception into one that means something to your caller is called **exception translation**. Pass the original along as the **cause**. The stack trace then shows both, and without it the log says that something failed, but not why.

```java
int parseAge(String text) {
    try {
        return Integer.parseInt(text);
    } catch (NumberFormatException e) {
        throw new IllegalArgumentException("Age has to be a number", e);
    }
}

void main() {
    try {
        parseAge("forty");
    } catch (IllegalArgumentException e) {
        IO.println(e.getMessage());
        IO.println("because: " + e.getCause().getMessage());
    }
}
```

```output
Age has to be a number
because: For input string: "forty"
```

## Three habits

- Never leave a `catch` block empty. If ignoring the problem is right, write down why.
- Catch the narrowest type you can do something about. `catch (Exception e)` also catches your own bugs.
- Log an exception or throw it on, not both. Doing both puts the same failure in the log several times.

Watch out for `return` in a `finally` block, too. It replaces whatever was happening, even an exception on its way out.

```java
@SuppressWarnings("finally")
int risky() {
    try {
        throw new IllegalStateException("something is badly wrong");
    } finally {
        return 42;
    }
}

void main() {
    IO.println(risky());
}
```

```output
42
```

The method returns normally, and the exception is lost: no caller can catch it, and nothing is logged.

## Explain it

Answer out loud before you open the points: **what's the difference between checked and unchecked exceptions, and when would you use each?**

<details>
<summary>What a good answer covers</summary>

- The compiler makes you catch or declare a checked one. Unchecked ones extend `RuntimeException`, and the compiler leaves them alone.
- A checked one fits a failure that the caller can expect and do something about. An unchecked one fits a mistake in the code, or a failure nobody nearby can handle.
- Checked ones spread through every signature on the way up, and they don't fit lambdas such as the ones streams take. That's why many frameworks avoid them.
- `Error` is a third branch, for problems of the JVM itself.

</details>
