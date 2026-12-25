> A **timeout** is a limit on how long a call may take before the caller gives up. Every call to another service needs one, because a thread that waits for an answer can't do anything else.

A slow service often does more harm than one that's down. If it's down, your call usually fails at once, and the thread is free again. If it's slow, more and more of your threads wait for it, until your application is slow as well, including the parts that don't use that service. A client without a limit can wait for minutes.

## Set a limit

Set two limits: one for getting a connection, and one for waiting for the answer. `RestClient` is Spring's client for sending requests. In this example, an application asks a weather service for the forecast and doesn't get an answer in time. The slow service is a controller in the same program.

```java
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.*;
import java.net.http.HttpClient;
import java.time.Duration;
import java.util.concurrent.CountDownLatch;

@SpringBootApplication
class ForecastApp {
    static void main(String[] args) {
        try (var app = SpringApplication.run(ForecastApp.class, args)) {
            var http = HttpClient.newBuilder().connectTimeout(Duration.ofMillis(500)).build();
            var requests = new JdkClientHttpRequestFactory(http);
            requests.setReadTimeout(Duration.ofMillis(300));
            var client = RestClient.builder()
                .baseUrl("http://localhost:" + app.getEnvironment().getProperty("local.server.port"))
                .requestFactory(requests)
                .build();

            try {
                client.get().uri("/forecast").retrieve().body(String.class);
            } catch (ResourceAccessException e) {
                IO.println("no forecast today");
            }
            app.getBean(SlowController.class).wakeUp.countDown();
        }
    }
}

@RestController
class SlowController {
    final CountDownLatch wakeUp = new CountDownLatch(1);

    @GetMapping("/forecast")
    String forecast() throws InterruptedException {
        wakeUp.await();
        return "rain";
    }
}
```

```output
no forecast today
```

In your own application, create one client for each service that you call, as a bean, because each service needs its own limits. Base them on how long the service normally takes. If nearly every answer arrives within 200 milliseconds, waiting for ten seconds only makes your own users wait too.

Then decide what to do without the answer. A page can often show everything except the forecast.

## Try again when it can help

Many failures last only a moment. Spring Framework 7 can repeat a call for you, without another library. The class in this example looks up exchange rates. Its server is too busy to answer the first two calls, and later refuses `???`, because there's no such currency:

```java
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.resilience.annotation.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.*;
import org.springframework.http.HttpStatus;

@EnableResilientMethods
@SpringBootApplication
class RatesApp {
    static void main(String[] args) {
        try (var app = SpringApplication.run(RatesApp.class, args)) {
            var rates = app.getBean(Rates.class);
            IO.println(rates.find("EUR"));
            try {
                rates.find("???");
            } catch (HttpClientErrorException e) {
                IO.println(e.getStatusCode());
            }
        }
    }
}

@Service
class Rates {
    private int calls = 0;

    @Retryable(includes = HttpServerErrorException.class, maxRetries = 3, delay = 20, jitter = 10, multiplier = 2)
    public String find(String currency) {
        calls += 1;
        IO.println("call " + calls + " for " + currency);
        // Stands in for a server that has a bad moment.
        if (currency.equals("???")) throw new HttpClientErrorException(HttpStatus.BAD_REQUEST);
        if (calls < 3) throw new HttpServerErrorException(HttpStatus.SERVICE_UNAVAILABLE);
        return "1.08";
    }
}
```

```output
call 1 for EUR
call 2 for EUR
call 3 for EUR
1.08
call 4 for ???
400 BAD_REQUEST
```

The rate for the euro arrived with the third call. The request for `???` wasn't repeated, because a bad request fails in the same way every time. Retry only what may succeed later: a 503 (the server is too busy), a 429 (you're asking too often), or a connection that was cut.

- **Make each pause longer and slightly random.** That's what `multiplier` and `jitter` do. Without them, all your servers try again at the same moment, and overload the other service just as it recovers.
- **Retry only what's safe to do twice.** A timeout doesn't tell you whether the work was done. Reading again does no harm. Before you repeat a payment, make sure that the other side recognizes the repeat, usually by an id that you send with it.
- **Retry in one place.** If three layers each try three times, one click becomes 27 calls.

`@Retryable` works through a [proxy](/#/lessons/spring-proxies), so a call from inside the same class isn't repeated.

## Call before the transaction starts

Inside a transaction, you'd hold a database connection for as long as the other service takes, including every retry. Make the call first, and save the result afterwards. The lesson on [connection pools](/#/lessons/spring-connection-pools) shows what happens otherwise.
