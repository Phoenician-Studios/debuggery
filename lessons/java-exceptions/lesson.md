> An **exception** is an object that signals that a method couldn't do its job. Throwing one stops the method, and control goes up the call stack to the nearest `catch` that accepts its type.

Java has two kinds of exception, and the compiler makes you deal with one of them.

- **Checked** ones, such as `IOException`, are for things that go wrong in a correct program: a missing file, a dropped connection. You have to catch them or declare them with `throws`.
- **Unchecked** ones extend `RuntimeException`. They're mostly for mistakes in the code, such as a null where there shouldn't be one.

Most modern Java code, Spring included, uses unchecked exceptions for nearly everything.

## Closing things

Files, connections and locks have to be closed even when something fails halfway. Put them in the parentheses after `try`, and Java closes them for you.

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

They close in the opposite order they were opened, and before the `catch` block runs.

## Keep the cause

When you turn a low-level exception into one that means something to your caller, pass the original along. Without it, whoever reads the log at night sees your message and has no idea what really happened.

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

The exception is gone. Nobody will ever hear about it.
