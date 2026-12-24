> A **`Mono`** is a description of work that will produce one value, none, or an error. A **`Flux`** is the same for any number of values. Neither does anything until something subscribes to it.

They come from a library called Reactor. WebFlux, Spring's other way to build a web application, is based on them: its methods return a description of how to get the answer, and Spring subscribes to it when it needs the answer.

```java
import reactor.core.publisher.Mono;

class LazyDemo {
    static void main(String[] args) {
        Mono<String> coffee = Mono.fromCallable(() -> {
            IO.println("  making coffee");
            return "coffee";
        });
        IO.println("nothing has happened");

        IO.println(coffee.map(String::toUpperCase).block());
        IO.println(coffee.block());
    }
}
```

```output
nothing has happened
  making coffee
COFFEE
  making coffee
coffee
```

`map` added a step to the recipe. `block()` ran it and waited for the result. Running it twice made coffee twice, because a `Mono` is the recipe and not the cup. A Java `CompletableFuture` or a JavaScript promise is different: those have already started.

In an application you hardly ever call `block()`. You return the `Mono` from your controller, and Spring asks for the value. That's called subscribing.

## A step that waits

Use `map` when a step has its result right away. When it needs to wait, for a request or a database, it gives you a `Mono` itself. Then use `flatMap`, which waits for the inner one and carries on with its value.

With a `Flux`, `flatMap` starts several at once.

```java
import java.time.Duration;
import java.util.List;
import reactor.core.publisher.*;

class OrderDemo {
    /** Stands in for a request that takes this long. */
    static Mono<String> fetch(String city, int milliseconds) {
        return Mono.just(city).delayElement(Duration.ofMillis(milliseconds));
    }

    static Mono<String> weatherIn(String city) {
        return fetch(city, city.equals("Lima") ? 300 : city.equals("Oslo") ? 150 : 10);
    }

    static void main(String[] args) {
        var cities = Flux.just("Lima", "Oslo", "Rome");
        IO.println("flatMap: " + cities.flatMap(OrderDemo::weatherIn).collectList().block());
        IO.println("flatMapSequential: "
            + cities.flatMapSequential(OrderDemo::weatherIn).collectList().block());
        IO.println("concatMap: " + cities.concatMap(OrderDemo::weatherIn).collectList().block());
    }
}
```

```output
flatMap: [Rome, Oslo, Lima]
flatMapSequential: [Lima, Oslo, Rome]
concatMap: [Lima, Oslo, Rome]
```

- **`flatMap`** has them all under way at the same time, and passes each on when it's ready. The order is lost.
- **`flatMapSequential`** also runs them at the same time, and puts the results back in order.
- **`concatMap`** starts the next one when the last is done. That's slower, and right when the steps must not overlap.

`flatMap` starts up to 256 at a time. Give it a second argument, as in `flatMap(this::weatherIn, 5)`, to be kinder to the service on the other side.

## Two things at once

`Mono.zip` asks for several values together and waits until it has all of them.

```java
import java.time.Duration;
import reactor.core.publisher.Mono;

class ZipDemo {
    static <T> Mono<T> slowly(T value) {
        return Mono.just(value).delayElement(Duration.ofMillis(300));
    }

    static void main(String[] args) {
        var start = System.nanoTime();
        var line = Mono.zip(slowly("Hotel Sol"), slowly(3), slowly(90))
            .map(all -> "%s, %d nights, %d euros".formatted(
                all.getT1(), all.getT2(), all.getT2() * all.getT3()))
            .block();
        var took = Duration.ofNanos(System.nanoTime() - start).toMillis();

        IO.println(line);
        IO.println(took < 800 ? "in the time of one, not of three" : "one after the other");
    }
}
```

```output
Hotel Sol, 3 nights, 270 euros
in the time of one, not of three
```

If one of them turns out empty, the whole `zip` is empty, and no error tells you so.

## Reading such code

Read a chain from top to bottom, as steps for each value. When you're lost, put `.log()` between two steps. It prints every value, error and finish that passes that point, and also who asked for how many.
