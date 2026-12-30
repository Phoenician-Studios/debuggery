> An **exception** is an object that signals that a method couldn't do its job. Throwing one stops the method, and control goes up the call stack to the nearest `catch` that accepts its type.

Files go missing, connections drop, and people type letters where a number should be. A method that runs into this usually can't decide what should happen next, because it doesn't know who called it or why. An exception lets it say what went wrong and leaves the decision to code that knows more.

Handling an exception badly often does more harm than the failure itself. If it's caught and ignored, the program continues with wrong data, and by the time somebody notices, there's nothing in the log to explain it.

## Checked and unchecked

Everything that can be thrown is a `Throwable`, and it comes in two branches. An `Error`, such as `OutOfMemoryError`, is a serious problem that a program normally can't fix, so you don't catch it. The compiler doesn't ask you to, and the language specification therefore counts errors as unchecked as well. An `Exception` is one of two kinds:

- **Checked** exceptions, such as `IOException`, are for failures that can happen in a correct program: a missing file, a dropped connection. The compiler makes you catch them or declare them with `throws`.
- **Unchecked** exceptions extend `RuntimeException`, and the compiler leaves them alone. They're for mistakes in the code, such as a `null` where there shouldn't be one, and for failures that nobody nearby can handle.

Checked exceptions sound safer, but they spread. Every method between the failure and the code that handles it has to declare them, and they don't fit the lambdas that you pass to streams. That's why many modern libraries and frameworks, Spring among them, prefer unchecked exceptions. A checked one still makes sense when the caller can expect the failure and do something about it.

## try-with-resources

Files and connections have to be closed, even when something fails halfway. If they aren't, the program works for days and then stops, because it has run out of them.

When you open a resource in the parentheses after `try`, Java closes it for you, whatever happens in the block. This is called **try-with-resources**, and it works with every class that implements `AutoCloseable`. The doors in this example print a line when they open and close, so you can see the order:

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

They closed in the reverse of the order in which they were opened, and before the `catch` block ran. If `close` throws an exception as well, the first exception is the one that you catch, and the second is attached to it as a **suppressed** exception. With a `finally` block that closes by hand, the second one would replace the first, and you'd lose the one that explains the failure.

## Keep the cause

A low-level exception often means little to the caller. Somebody who filled in a form doesn't care about a `NumberFormatException`, and does care that the age has to be a number. Replacing an exception with another that fits the caller is called **exception translation**.

When you do that, pass the original along as the **cause**, which is known as exception chaining. The stack trace then shows both. Without it, the log says that something failed, but not why:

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

- **Never leave a `catch` block empty.** The failure still happened, and now nobody knows. If ignoring it really is right, write down why.
- **Catch the narrowest type that you can do something about.** `catch (Exception e)` also catches the bugs in your own code, and treats them like the failure you expected.
- **Log an exception or rethrow it, but don't do both.** Otherwise the same failure appears in the log several times, and looks like several problems.

Avoid a `return` in a `finally` block, too. It replaces whatever was happening, even an exception on its way out:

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

The method returned normally, and the exception is gone. No caller can catch it, and nothing was logged. Use `finally` only to clean up.

## Explain it

Answer out loud before you open the points: **what's the difference between checked and unchecked exceptions, and when would you use each?**

<details>
<summary>What a good answer covers</summary>

- The compiler makes you catch or declare a checked one. Unchecked ones extend `RuntimeException`, and the compiler leaves them alone.
- A checked one fits a failure that the caller can expect and do something about. An unchecked one fits a mistake in the code, or a failure nobody nearby can handle.
- Checked ones spread through every signature on the way up, and they don't fit lambdas such as the ones streams take. That's why many frameworks avoid them.
- An `Error` isn't an `Exception` at all. It's the other branch of `Throwable`, for serious problems such as running out of memory. The compiler doesn't make you catch it, so it counts as unchecked too.

</details>
