> **JUnit** is the testing framework that nearly every Java project uses. A test is a method marked `@Test`, which passes if it ends normally and fails if it throws.

Tests let you change code that you didn't write, or wrote a year ago, and know within seconds whether it still does what it should. That only works if you can trust them. If a test passes while the code is broken, or fails now and then for no clear reason, people soon ignore it.

Tests go in ordinary classes. The `assert` methods compare what you got with what you expected, and throw if the two differ. Your build tool runs them with `mvn test` or `gradle test`. Under each example below, a ✓ marks a test that passed and a ✗ one that failed.

A music player shows the length of a song as minutes and seconds. The first test checks one length, and the second checks several:

```java SongLength.java
public class SongLength {
    public static String show(int seconds) {
        return "%d:%02d".formatted(seconds / 60, seconds % 60);
    }
}
```

```java SongLengthTest.java
import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class SongLengthTest {
    @Test
    void addsAZeroToShortSeconds() {
        assertEquals("3:05", SongLength.show(185));
    }

    @ParameterizedTest(name = "{0} seconds is {1}")
    @CsvSource({"0, 0:00", "59, 0:59", "60, 1:00", "3600, 1:00:00"})
    void showsAnyLength(int seconds, String expected) {
        assertEquals(expected, SongLength.show(seconds));
    }
}
```

```output
✓ addsAZeroToShortSeconds()
✓ "0" seconds is "0:00"
✓ "59" seconds is "0:59"
✓ "60" seconds is "1:00"
✗ "3600" seconds is "1:00:00"
    expected: <1:00:00> but was: <60:00>
```

The last case found a bug: the code doesn't handle a recording of an hour or more. A test that runs once for each set of values is a **parameterized test**. With `@ParameterizedTest`, another case costs you one line, so it's easy to include the **boundary values**, where bugs tend to be: zero, both sides of a limit, and something very large.

`assertEquals` takes the expected value first. If you swap the two, the test still works, but its message says "expected" for the value that the code produced. Whoever reads that message looks for the bug in the wrong place.

## Each test starts fresh

A test has to be **isolated**, which means that its result can't depend on the tests that ran before it. JUnit helps by creating a new object of your class for every test, so ordinary fields start over each time. Static fields don't, because they belong to the class.

In this example, a method marked `@BeforeEach` runs before each of the two tests and adds a guest to both lists:

```java GuestListTest.java
import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class GuestListTest {
    static final List<String> shared = new ArrayList<>();
    final List<String> fresh = new ArrayList<>();

    @BeforeEach
    void inviteAna() {
        shared.add("Ana");
        fresh.add("Ana");
    }

    @Test
    void aFreshListHasOnlyAna() {
        assertEquals(List.of("Ana"), fresh);
    }

    @Test
    void bothTestsSeeTheSharedOne() {
        assertEquals(List.of("Ana"), shared);
    }
}
```

```output
✓ aFreshListHasOnlyAna()
✗ bothTestsSeeTheSharedOne()
    expected: <[Ana]> but was: <[Ana, Ana]>
```

The second test failed because of what the first one left behind. If you run it alone, it passes, which is what makes this kind of failure so confusing. When a test passes alone and fails with the others, look for something they share: a static field, a file, or a row in a database.

JUnit doesn't promise to run tests in the order in which they're written, so never let one test prepare something for the next.

## Errors and the time

Code that refuses bad input needs tests too. `assertThrows` checks that an exception is thrown, and returns it, so that you can check its message as well.

Time needs more thought. If the code asks the computer for today's date, a test that passes today fails next month. Give such code a `Clock` instead, so that the test can decide what time it is. Here, a voucher is valid until May 31, and the tests check the last second of that day and the first second after it:

```java Voucher.java
import java.time.Clock;
import java.time.LocalDate;

public class Voucher {
    private final LocalDate lastDay;
    private final Clock clock;

    public Voucher(LocalDate lastDay, Clock clock) {
        this.lastDay = lastDay;
        this.clock = clock;
    }

    public void use() {
        if (LocalDate.now(clock).isAfter(lastDay)) {
            throw new IllegalStateException("ended on " + lastDay);
        }
    }
}
```

```java VoucherTest.java
import static org.junit.jupiter.api.Assertions.*;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import org.junit.jupiter.api.Test;

class VoucherTest {
    static final LocalDate MAY_31 = LocalDate.of(2027, 5, 31);

    static Clock clockAt(String moment) {
        return Clock.fixed(Instant.parse(moment), ZoneOffset.UTC);
    }

    @Test
    void isRefusedTheDayAfter() {
        var voucher = new Voucher(MAY_31, clockAt("2027-06-01T00:00:00Z"));
        var error = assertThrows(IllegalStateException.class, voucher::use);
        assertEquals("ended on 2027-05-31", error.getMessage());
    }

    @Test
    void worksOnTheLastDay() {
        var voucher = new Voucher(MAY_31, clockAt("2027-05-31T23:59:59Z"));
        assertDoesNotThrow(voucher::use);
    }
}
```

```output
✓ isRefusedTheDayAfter()
✓ worksOnTheLastDay()
```

In the application, you pass `Clock.systemDefaultZone()`, and the class works with the real time.

## What else you'll meet

- **AssertJ** is a library for assertions that read more like a sentence, and that say more when they fail: `assertThat(names).containsExactly("Ana", "Ben")`.
- **Mockito** creates [test doubles](/lessons/testing-fakes), objects that stand in for real ones, and calls them mocks. With `when(rates.find("EUR")).thenReturn(1.08)`, yours is a **stub**: it returns a fixed value. With `verify(mailer).send(receipt)`, it's a **mock** in the narrower sense, because the test checks how it was called. Use them for what's slow or out of your control, such as another company's service. If a test consists mostly of `when` lines, it tests the doubles instead of your code. For records and lists, use real ones.
- **`@Nested`** groups tests in an inner class, for example everything about an empty basket.
- **`@Disabled`** switches a test off. Write down why and until when, or it stays off for good.
