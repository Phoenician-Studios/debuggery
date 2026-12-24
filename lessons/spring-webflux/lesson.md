> **WebFlux** is Spring's non-blocking web framework. A few threads handle all the requests: instead of waiting for a slow answer, a thread works on another request. That only holds while your own code never blocks a thread.

In an ordinary Spring application, every request gets a thread. If it waits half a second for another service, the thread waits with it. A server with 200 threads can then have 200 requests waiting, and number 201 stands in line.

WebFlux has about one thread for each processor. A thread starts the call to the other service and goes on with somebody else's request. When the answer arrives, a thread picks the first request up where it was left. It's the same idea as the event loop in JavaScript.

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

A controller looks almost the same as before. It returns a `Mono` or a `Flux`, and Spring subscribes to it. `WebClient` is the client that goes with it.

## Never block one of those threads

With only a few threads, one that waits is a disaster. Four slow calls on a machine with four processors, and the whole server stops answering, health checks included.

Sometimes Reactor notices.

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

It refuses `block()`, because that's its own method. It can't see that an old library sleeps, reads a file or waits for JDBC. The second line did exactly that and nobody complained. (`Schedulers.parallel()` stands in for the server's threads here. Reactor treats both the same way.)

Move such calls to `Schedulers.boundedElastic()`, a pool that's meant for waiting. In your tests, a tool called BlockHound finds the ones you've missed.

JPA always blocks. A WebFlux application that reads everything through JPA has the difficulties of both and the advantages of neither. The database driver that fits is called R2DBC.

## Do you need it?

For years, WebFlux was the way to have thousands of requests waiting at once. Since Java 21 there are virtual threads, which wait without costing much. Set `spring.threads.virtual.enabled=true`, and ordinary Spring code can do that as well. You keep code that reads from top to bottom, error traces that make sense, and JPA.

Choose WebFlux when

- you send a stream: progress, prices, or an answer that arrives word by word,
- the reader may be slower than you, and has to be able to say "not so fast". That's called backpressure, and Reactor has it built in,
- you put together answers from many services, with time limits and fallbacks, and like how the operators express it,
- the application already uses it.

For a normal application with a database, use Spring MVC with virtual threads. Don't mix the two styles in one application. If you want `WebClient` in an MVC one, that's fine.

## Explain it

Answer out loud before you open the points: **when would you choose WebFlux, and when not?**

<details>
<summary>What a good answer covers</summary>

- WebFlux handles many requests with a few threads, because no thread waits for a slow answer.
- It fits when you stream data, need backpressure, or combine answers from many services.
- It only works if nothing blocks. One blocking call, such as JPA, can stop the whole server.
- For a normal application with a database, Spring MVC with virtual threads can also have many requests waiting.
- That code is easier to read and debug, and it can use JPA.

</details>
