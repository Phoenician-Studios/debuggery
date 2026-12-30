> **Subscribing** to a `Mono` or a `Flux` is the call that starts the work it describes. A step that nobody subscribes to never runs, and that's a common mistake in reactive code.

Such a step doesn't fail either. There's no exception and nothing in the log. The code looks right and returns a result, but part of the work is missing. The other mistakes in this lesson are quiet in a similar way, because values, empty results and errors travel along the chain, where ordinary Java habits don't catch them.

## A step that never runs

An application keeps a diary of the plants that were watered. The two methods in this example should both add a line to it, and only the second one does:

```java
import java.util.*;
import reactor.core.publisher.Mono;

class ForgottenDemo {
    static final List<String> diary = new ArrayList<>();

    static Mono<Void> write(String line) {
        return Mono.fromRunnable(() -> diary.add(line));
    }

    static Mono<String> forgetful(String plant) {
        return Mono.just(plant).map(name -> {
            write("watered " + name);
            return name + " is happy";
        });
    }

    static Mono<String> careful(String plant) {
        return Mono.just(plant)
            .flatMap(name -> write("watered " + name).thenReturn(name + " is happy"));
    }

    static void main(String[] args) {
        IO.println(forgetful("fern").block() + ", diary: " + diary);
        IO.println(careful("cactus").block() + ", diary: " + diary);
    }
}
```

```output
fern is happy, diary: []
cactus is happy, diary: [watered cactus]
```

In `forgetful`, `write(...)` created a description of the work, and nothing used it. Whenever you call something that returns a `Mono`, make it part of the chain, with `flatMap`, `then` or `thenReturn`.

Calling `subscribe()` yourself in the middle isn't a solution. The step then runs separately: nobody waits for it, its errors end up in a log at best, and it isn't part of your transaction.

## A Mono without a value

A `Mono` can finish without a value, for example because a row doesn't exist. The steps that follow it don't run, because there's nothing to run them with. `switchIfEmpty` provides something else in that case, but it's easy to use in a way that does too much.

A library looks up a person's card, and creates one if there isn't any. Ida has a card, and Tom doesn't:

```java
import reactor.core.publisher.Mono;

class EmptyDemo {
    static Mono<String> find(String name) {
        return name.equals("Ida") ? Mono.just("Ida's card") : Mono.empty();
    }

    static Mono<String> makeCard(String name) {
        IO.println("  called makeCard for " + name);
        return Mono.just(name + "'s new card");
    }

    static void main(String[] args) {
        IO.println(find("Tom").map(String::toUpperCase).block());

        IO.println("without defer");
        IO.println(find("Ida").switchIfEmpty(makeCard("Ida")).block());

        IO.println("with defer");
        IO.println(find("Ida").switchIfEmpty(Mono.defer(() -> makeCard("Ida"))).block());
        IO.println(find("Tom").switchIfEmpty(Mono.defer(() -> makeCard("Tom"))).block());
    }
}
```

```output
null
without defer
  called makeCard for Ida
Ida's card
with defer
Ida's card
  called makeCard for Tom
Tom's new card
```

The first line is `null`, because Tom has no card and the step with `toUpperCase` never ran.

Without `defer`, `makeCard` was called for Ida, who already had a card. Java evaluates an argument before it calls the method, whether the method needs it or not. That's harmless if `makeCard` only creates a `Mono`. If it does anything before that, such as counting or logging, it does so every time. `Mono.defer` calls it only when the value is needed.

## Errors travel along the chain

An exception inside a step doesn't reach the code that built the chain. It becomes a signal that skips the ordinary steps, until one of them handles it. A `try` around the chain catches only what goes wrong while you build it. The example shows a retry, a time limit, and an error that's replaced with a fallback value:

```java
import java.time.Duration;
import java.util.concurrent.TimeoutException;
import java.util.concurrent.atomic.AtomicInteger;
import reactor.core.publisher.Mono;
import reactor.util.retry.Retry;

class ErrorDemo {
    static Mono<String> loadRoute(AtomicInteger calls) {
        return Mono.fromCallable(() -> {
            if (calls.incrementAndGet() < 3) throw new IllegalStateException("busy");
            return "the coast road";
        });
    }

    static void main(String[] args) {
        var calls = new AtomicInteger();
        IO.println(loadRoute(calls)
            .retryWhen(Retry.backoff(3, Duration.ofMillis(10)))
            .block() + " after " + calls + " calls");

        IO.println(Mono.<String>never()
            .timeout(Duration.ofMillis(50))
            .onErrorReturn(TimeoutException.class, "the usual road")
            .block());

        IO.println(Mono.<String>error(new IllegalArgumentException("no such place"))
            .onErrorMap(e -> new RuntimeException("Can't plan this trip", e))
            .doOnError(e -> IO.println("  log: " + e.getMessage()))
            .onErrorResume(e -> Mono.just("stay at home"))
            .block());
    }
}
```

```output
the coast road after 3 calls
the usual road
  log: Can't plan this trip
stay at home
```

- **`retryWhen`** with `backoff` waits a little longer before each new attempt. Retry only what's safe to do twice.
- **`timeout`** gives up after a while. A request made with `WebClient` waits for the response without a limit unless you set one.
- **`onErrorReturn` and `onErrorResume`** continue with another value. Name the error that you expect, as the second case does. Otherwise they also hide a `NullPointerException` that you'd want to know about.
- **`doOnError`** only observes the error, for example to log it. The error continues along the chain.

## Find the user who's signed in

A chain can move from one thread to another, so anything stored in a `ThreadLocal` may be missing, or belong to another request. That includes `SecurityContextHolder`, and the ids in your log lines.

In WebFlux, the user is stored in Reactor's `Context`, which travels with the chain. Get it with `ReactiveSecurityContextHolder.getContext()`, or as a `Principal` parameter in your controller. With `spring.reactor.context-propagation=auto`, Spring Boot also passes on the ids for logging and tracing.

## Subscribe in your tests

A test that calls a method and never subscribes always passes, because the work never runs. `StepVerifier`, from the `reactor-test` library, subscribes and checks each signal: `StepVerifier.create(mono).expectNext("a").verifyComplete()`.
