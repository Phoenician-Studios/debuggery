> **WebFlux** is Spring's non-blocking web framework. It handles all requests with a few threads: instead of waiting for a slow answer, a thread works on another request.

In an ordinary Spring application, every request gets its own thread. If the request waits half a second for another service, the thread waits with it. A server with 200 threads can have 200 requests waiting, and the next one has to queue, even if the processor has almost nothing to do.

WebFlux has about one thread for each processor core. A thread starts the call to the other service and goes on with another request. When the answer arrives, a thread continues the first request from where it stopped. The event loop in JavaScript uses the same idea. In return, your code must never block one of those threads, and that's harder than it sounds.

## Many requests, few threads

This program asks its own server about 200 trains at the same time. Each answer takes 100 milliseconds, and the controller remembers which threads worked on them:

```java
import java.time.Duration;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.boot.WebApplicationType;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.*;

@SpringBootApplication
class TrainsApp {
    static void main(String[] args) {
        var builder = new SpringApplicationBuilder(TrainsApp.class).web(WebApplicationType.REACTIVE);
        try (var app = builder.run(args)) {
            var port = app.getEnvironment().getProperty("local.server.port");
            var client = WebClient.create("http://localhost:" + port);

            var answers = Flux.range(1, 200)
                .flatMap(number -> client.get().uri("/trains/{number}", number)
                    .retrieve().bodyToMono(String.class))
                .collectList().block();

            var threads = app.getBean(TrainController.class).threads.size();
            var processors = Runtime.getRuntime().availableProcessors();
            IO.println(answers.size() + " answers");
            IO.println(threads <= Math.max(4, processors) ? "from a handful of threads" : "from many threads");
        }
    }
}

@RestController
class TrainController {
    final Set<String> threads = ConcurrentHashMap.newKeySet();

    @GetMapping("/trains/{number}")
    Mono<String> find(@PathVariable int number) {
        threads.add(Thread.currentThread().getName());
        // Stands in for a service that takes a while to answer.
        return Mono.just("train " + number + " is on time").delayElement(Duration.ofMillis(100));
    }
}
```

```output
200 answers
from a handful of threads
```

The controller looks almost the same as in an ordinary application. It returns a `Mono` or a `Flux`, and Spring subscribes to it. `WebClient` is the matching client for sending requests without blocking.

## Never block a request thread

With so few threads, each one that waits is a large part of the server. On a machine with four cores, four slow calls are enough to stop it from answering anything, including its health checks.

Reactor notices only some of these mistakes. In this example, the first attempt calls `block()`, the second one calls an old library that sleeps, and the third one runs the same library on threads that are allowed to wait:

```java
import java.time.Duration;
import java.util.concurrent.TimeUnit;
import reactor.core.publisher.Mono;
import reactor.core.scheduler.Schedulers;

class BlockingDemo {
    static String readFromOldLibrary() throws InterruptedException {
        TimeUnit.MILLISECONDS.sleep(20);
        return "a value";
    }

    static void main(String[] args) {
        var wrong = Mono.just(5)
            .publishOn(Schedulers.parallel())
            .map(n -> Mono.delay(Duration.ofMillis(n)).block());
        try {
            wrong.block();
        } catch (IllegalStateException e) {
            IO.println(e.getMessage().replaceAll("parallel-\\d+", "parallel-1"));
        }

        var unnoticed = Mono.fromCallable(BlockingDemo::readFromOldLibrary)
            .map(value -> value + ", on an event loop thread: " + Schedulers.isInNonBlockingThread())
            .subscribeOn(Schedulers.parallel());
        IO.println(unnoticed.block());

        var right = Mono.fromCallable(BlockingDemo::readFromOldLibrary)
            .map(value -> value + ", on an event loop thread: " + Schedulers.isInNonBlockingThread())
            .subscribeOn(Schedulers.boundedElastic());
        IO.println(right.block());
    }
}
```

```output
block()/blockFirst()/blockLast() are blocking, which is not supported in thread parallel-1
a value, on an event loop thread: true
a value, on an event loop thread: false
```

Reactor refuses `block()`, because that's its own method. It can't see that a library sleeps, reads a file or waits for JDBC, so the second attempt blocked a thread that must not wait, and nothing reported it. (`Schedulers.parallel()` stands in for the threads of the server here, because Reactor treats both the same way.)

Move calls like that to `Schedulers.boundedElastic()`, a pool that's meant for waiting. In your tests, a tool called BlockHound finds the ones that you've missed.

JPA always blocks, so it doesn't fit. A WebFlux application that does all its reading through JPA has the difficulties of both and the advantages of neither. A database driver that doesn't block needs to support R2DBC.

## Decide whether you need it

For years, WebFlux was the way to let thousands of requests wait at once. Since Java 21, virtual threads can do that too, because a virtual thread that waits costs very little. Set `spring.threads.virtual.enabled=true`, and ordinary Spring code gets the same advantage. You keep code that reads from top to bottom, stack traces that make sense, and JPA.

WebFlux is still a good choice in these situations:

- **You send a stream,** such as progress, prices, or an answer that arrives word by word.
- **The receiver may be slower than you,** and needs a way to ask for less. This is called **backpressure**, and Reactor has it built in.
- **You combine answers from many services,** with time limits and fallbacks, which its operators express well.
- **The application already uses it.**

For an ordinary application with a database, use Spring MVC with virtual threads. Choose one of the two styles for the whole application, because mixing them makes it hard to know which threads may block. Using `WebClient` in an MVC application is fine.

## Explain it

Answer out loud before you open the points: **when would you choose WebFlux, and when not?**

<details>
<summary>What a good answer covers</summary>

- WebFlux handles many requests with a few threads, because no thread waits for a slow answer.
- It fits when you stream data, need backpressure, or combine answers from many services.
- It works only if nothing blocks. A few blocking calls, for example through JPA, can stop the whole server.
- For an ordinary application with a database, Spring MVC with virtual threads can also have many requests waiting.
- That code is easier to read and debug, and it can use JPA.

</details>
