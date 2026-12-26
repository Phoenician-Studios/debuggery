> A **`Mono`** is a description of work that will produce one value, no value, or an error. A **`Flux`** is the same for any number of values. Neither of them does anything until something subscribes to it.

Both come from a library called Reactor. WebFlux, Spring's non-blocking web framework, is built on them. Your methods return a description of how to get the result, and Spring runs it when it needs the result, so no thread has to wait in the meantime.

Code like this looks like a row of ordinary method calls, but it runs later than it appears to, and sometimes more than once. Once you read it as a description of work, most of its behavior makes sense.

## A description of work

This program describes how to make coffee, and prints a line when the coffee is really made:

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

Creating the `Mono` did nothing. `map` added a step to the description, and `block()` ran it and waited for the result. The second `block()` ran it all again, so the coffee was made twice. A JavaScript promise is different, because its work has already started when you get it.

In an application, you rarely call `block()`. You return the `Mono` from your controller, and Spring **subscribes** to it, which means that it starts the work and asks for the value.

## Steps that have to wait

Use `map` for a step that has its result immediately. A step that has to wait, for a request or a database, returns a `Mono` itself. For those, use `flatMap`, which waits for the inner `Mono` and continues with its value.

On a `Flux`, `flatMap` starts several of them at once, so the results can arrive in a different order. This example asks for the weather in three cities. The response for Lima takes longest, and the one for Rome is the fastest.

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

- **`flatMap`** runs them at the same time, and passes on each result when it's ready. The order is lost.
- **`flatMapSequential`** also runs them at the same time, and puts the results back in order.
- **`concatMap`** starts each one when the previous one is done. That's slower, but it's what you need when the steps must not overlap.

`flatMap` runs up to 256 at a time, which can overload the service that you're calling. Give it a second argument to set a lower limit, as in `flatMap(this::weatherIn, 5)`.

## Combine several values

`Mono.zip` runs several at the same time, and waits until it has all the values. A booking page needs the name of a hotel, the number of nights and the price for one night, and each takes 300 milliseconds to load:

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

If one of the values turns out to be empty, for example because a row doesn't exist, the whole `zip` is empty. No error tells you that, so decide what an empty value should mean before you combine it with others.

## Read a chain

Read a chain from top to bottom, as the steps that each value goes through. When you can't tell what happens in the middle, put `.log()` between two steps. It prints every value, error and completion that passes that point, and how many values were requested.
