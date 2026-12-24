> **JUnit** is the testing framework that nearly every Java project uses. A test is a method marked `@Test`, which passes if it ends normally and fails if it throws.

Tests go in ordinary classes. The `assert` methods throw when something isn't what you expected.

Your build tool runs the tests with `mvn test` or `gradle test`. The lines under these examples have a ✓ or a ✗ for each one.

```java
import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.api.*;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class SongLength {
    static String show(int seconds) {
        return "%d:%02d".formatted(seconds / 60, seconds % 60);
    }
}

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

The last case found a bug: the code doesn't handle an hour or more. A test that runs once for each set of values is a **parameterized test**. With `@ParameterizedTest`, another case costs one line, so it's easy to add the **boundary values**: zero, both sides of a limit, something very large.

`assertEquals` takes the expected value first. The other way round it still works, but the message says it backwards, which is confusing when you're looking for a bug.

## Each test starts fresh

JUnit makes a new object of your class for every test, so fields start over. Static fields don't.

```java
import static org.junit.jupiter.api.Assertions.*;

import java.util.*;
import org.junit.jupiter.api.*;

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

`@BeforeEach` ran before both tests. The second one failed because of what the first left behind. Run it alone and it passes. A test has to be **isolated**: its result can't depend on which others ran before it. When it does, the cause is something shared, such as a static field, a file or a row in a database.

JUnit doesn't promise to run tests in the order they're written, so never let one prepare something for the next.

## Errors and the time

`assertThrows` checks that something fails, and gives you the exception. Code that needs the time should be given a `Clock`, so that a test can choose it.

```java
import static org.junit.jupiter.api.Assertions.*;

import java.time.*;
import org.junit.jupiter.api.*;

class Voucher {
    private final LocalDate lastDay;
    private final Clock clock;

    Voucher(LocalDate lastDay, Clock clock) {
        this.lastDay = lastDay;
        this.clock = clock;
    }

    void use() {
        if (LocalDate.now(clock).isAfter(lastDay)) {
            throw new IllegalStateException("ended on " + lastDay);
        }
    }
}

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

In the application, pass `Clock.systemDefaultZone()`.

## What else you'll meet

- **AssertJ** reads more like a sentence, and says more when it fails: `assertThat(names).containsExactly("Ana", "Ben")`.
- **Mockito** makes a **mock**, an object that stands in for a real one: `when(rates.find("EUR")).thenReturn(1.08)`. Use it for what's slow or outside your control, such as another company's service. If a test is mostly `when` lines, it checks your mocks and not your code. For records and lists, use real ones.
- **`@Nested`** groups tests in an inner class, for example everything about an empty basket.
- **`@Disabled`** switches a test off. Write down why and until when, or it stays off for good.
