> **Subscribing** is what starts the work that a `Mono` or `Flux` describes. Most bugs in reactive code come from a step that nobody subscribes to.

Such a step doesn't run, and there's no error to tell you.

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

`write(...)` made a recipe and threw it away. The answer looked fine, and the diary stayed empty. Whenever you call something that returns a `Mono`, it has to become part of the chain, with `flatMap`, `then` or `thenReturn`.

Calling `subscribe()` yourself in the middle isn't the cure. It runs, but on its own: nobody waits for it, its errors go to a log at best, and it isn't in your transaction.

## Nothing isn't null

A `Mono` can finish without a value, for example when a row isn't there. The steps that follow don't run then, because there's nothing to run them with. `switchIfEmpty` says what to do about it, and has a trap of its own.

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

Ida had a card already. `makeCard("Ida")` was called all the same, because Java works out an argument before it calls the method. If `makeCard` only builds a `Mono`, that's harmless. If it does anything before that, such as counting or logging, it happens every time. `Mono.defer` waits until it's needed.

## When it fails

An exception inside a step doesn't fly up through your code. It travels down the chain as a signal, past every ordinary step, until something handles it. A `try` around the chain only catches what goes wrong while you put it together.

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

- `retryWhen` with `backoff` waits a little longer before each new try. Only retry what's safe to do twice.
- `timeout` gives up after a while. A request made with `WebClient` has no limit on the answer unless you set one.
- `onErrorReturn` and `onErrorResume` give another answer. Name the error you expect, as the second one here does. Without it, they also swallow a `NullPointerException` you'd want to know about.
- `doOnError` looks and doesn't handle.

## Who is signed in?

A chain moves from thread to thread, so anything kept in a `ThreadLocal` gets lost, or belongs to someone else. That goes for the id in your log lines and for `SecurityContextHolder`. In WebFlux, the signed-in user travels in Reactor's `Context`. Get it with `ReactiveSecurityContextHolder.getContext()`, or as a `Principal` parameter in your controller. With `spring.reactor.context-propagation=auto`, Spring Boot carries log and trace ids along for you.

## Testing it

`StepVerifier`, from the `reactor-test` library, subscribes and checks each signal: `StepVerifier.create(mono).expectNext("a").verifyComplete()`. A test that only calls a method and never subscribes passes whatever you wrote, for the same reason that this page began with.
