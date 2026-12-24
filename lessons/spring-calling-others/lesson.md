> A **timeout** is a limit on how long a call may take before the caller gives up. Every call to another service needs one, because the threads that wait for a slow answer can't do anything else.

A service that's slow does more harm than one that's down, because your application slows down with it. A client without a time limit can wait for minutes.

Set two limits: one for getting a connection and one for waiting for the answer. `RestClient` is Spring's way to send a request. Here it calls a controller in the same program that never answers in time.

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

In an application, make one client for each service you call, as a bean. Pick the limit from how long that service normally takes: if nearly every answer comes within 200 milliseconds, waiting ten seconds only hurts you.

Then decide what to do without the answer. A page can show everything except the forecast.

## Trying again

Many failures are over in a moment. Spring Framework 7 can retry for you, without another library.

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

The bad request wasn't tried again, because it would fail the same way every time. Only retry what can get better: a 503 (too busy), a 429 (you're asking too often), a connection that was cut.

- **`multiplier`** makes each pause longer than the last, and **`jitter`** makes it a little random. Without them, all your servers come back at the same moment and knock the other one over again.
- **Retry only what's safe to do twice.** A time-out doesn't tell you whether the work was done. Reading is safe. Before you retry a payment, make sure the other side recognizes a repeat, usually by an id you send along.
- **Retry in one place.** If three layers each try three times, one click becomes 27 calls.

`@Retryable` works through a proxy, so a call from inside the same class isn't retried.

## Don't do it in a transaction

The transaction would hold a database connection for as long as the other service takes, retries included. Call first and save after. The lesson on connections shows what happens otherwise.
