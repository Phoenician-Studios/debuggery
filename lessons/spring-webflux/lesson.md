> **WebFlux** is Spring's non-blocking web framework. It handles all requests with a few threads: instead of waiting for a slow response, a thread works on another request.

In an ordinary Spring application, which is built on Spring MVC, every request gets its own thread. If the request waits half a second for another service, the thread waits with it. A server with 200 threads can have 200 requests waiting, and the next one has to queue, even if the processor has almost nothing to do.

WebFlux has about one thread for each processor core. A thread starts the call to the other service and goes on with another request. When the response arrives, a thread continues the first request from where it stopped. The event loop in JavaScript uses the same idea. In return, your code must never block one of those threads, and that's harder than it sounds.

## Many requests, few threads

This controller asks another service for the timetable of a train, and that service takes 100 milliseconds to respond. The result shows what happened when 200 requests arrived at once:

```java TrainController.java
import org.springframework.web.bind.annotation.*;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

@RestController
public class TrainController {
    private final WebClient timetable;

    public TrainController(WebClient timetable) {
        this.timetable = timetable;
    }

    @GetMapping("/trains/{number}")
    public Mono<String> find(@PathVariable int number) {
        return timetable.get()
            .uri("/trains/{number}", number)
            .retrieve()
            .bodyToMono(String.class);
    }
}
```

```java hidden
import java.time.Duration;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.WebApplicationType;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.server.WebFilter;
import reactor.core.publisher.*;
import reactor.netty.http.server.HttpServer;

@SpringBootApplication
class TrainsApp {
    private static final Set<String> threads = ConcurrentHashMap.newKeySet();

    static void main() {
        var slowTimetable = HttpServer.create().host("localhost").port(0)
            .handle((_, response) -> response.sendString(
                Mono.just("on time").delayElement(Duration.ofMillis(100))))
            .bindNow();
        var builder = new SpringApplicationBuilder(TrainsApp.class).web(WebApplicationType.REACTIVE);
        try (var app = builder.run("--timetable.url=http://localhost:" + slowTimetable.port())) {
            var port = app.getEnvironment().getProperty("local.server.port");
            var client = WebClient.create("http://localhost:" + port);
            IO.println("Requests: GET /trains/1 to GET /trains/200, all at once");
            var responses = Flux.range(1, 200)
                .flatMap(number -> client.get().uri("/trains/{number}", number)
                    .retrieve().toEntity(String.class))
                .filter(response -> response.getStatusCode().value() == 200)
                .collectList().block();
            IO.println("Responses with status 200 OK: " + responses.size());
            var few = Math.max(4, Runtime.getRuntime().availableProcessors());
            IO.println("Threads used: " + (threads.size() <= few ? "a handful" : "many"));
        } finally {
            slowTimetable.disposeNow();
        }
    }

    @Bean
    WebClient timetable(@Value("${timetable.url}") String url) {
        return WebClient.create(url);
    }

    @Bean
    WebFilter rememberThread() {
        return (exchange, chain) -> {
            threads.add(Thread.currentThread().getName());
            return chain.filter(exchange);
        };
    }
}
```

```output
Requests: GET /trains/1 to GET /trains/200, all at once
Responses with status 200 OK: 200
Threads used: a handful
```

The controller looks almost the same as in an ordinary application. It returns a `Mono` or a `Flux`, and Spring subscribes to it. `WebClient` sends the request to the other service without blocking the thread.

## Never block a request thread

With so few threads, each one that waits is a large part of the server. On a machine with four cores, four slow calls are enough to stop it from responding to anything, including its health checks.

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

JPA always blocks, so it doesn't fit. A WebFlux application that does all its reading through JPA has the difficulties of both and the advantages of neither. To use a database without blocking, you need a driver for R2DBC in place of JDBC.

## Decide whether you need it

For years, WebFlux was the way to let thousands of requests wait at once. Since Java 21, virtual threads can do that too, because a virtual thread that waits costs very little. Set `spring.threads.virtual.enabled=true`, and ordinary Spring code gets the same advantage. You keep code that reads from top to bottom, stack traces that make sense, and JPA.

WebFlux is still a good choice in these situations:

- **You send a stream,** such as progress, prices, or text that arrives word by word.
- **The receiver may be slower than you,** and needs a way to ask for less. This is called **backpressure**, and Reactor has it built in.
- **You combine responses from many services,** with time limits and fallbacks, which its operators express well.
- **The application already uses it.**

For an ordinary application with a database, use Spring MVC with virtual threads. Choose one of the two styles for the whole application, because mixing them makes it hard to know which threads may block. Using `WebClient` in an MVC application is fine.

## Explain it

Answer out loud before you open the points: **when would you choose WebFlux, and when not?**

<details>
<summary>What a good answer covers</summary>

- WebFlux handles many requests with a few threads, because no thread waits for a slow response.
- It fits when you stream data, need backpressure, or combine responses from many services.
- It works only if nothing blocks. A few blocking calls, for example through JPA, can stop the whole server.
- For an ordinary application with a database, Spring MVC with virtual threads can also have many requests waiting.
- That code is easier to read and debug, and it can use JPA.

</details>
