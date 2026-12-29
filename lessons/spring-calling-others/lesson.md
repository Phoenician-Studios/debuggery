> A **timeout** is a limit on how long a call may take before the caller gives up. Every call to another service needs one, because a thread that waits for a response can't do anything else.

A slow service often does more harm than one that's down. If it's down, your call often fails at once, and the thread is free again. If it's slow, more and more of your threads wait for it, until your application is slow as well, including the parts that don't use that service. A client without a limit can wait for minutes.

## Set a limit

Set two limits: one for getting a connection, and one for waiting for the response. `RestClient` is Spring's client for sending requests. In this example, an application asks a weather service for the forecast, and the weather service doesn't respond in time:

```java ForecastConfig.java
import java.net.http.HttpClient;
import java.time.Duration;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

@Configuration
public class ForecastConfig {
    @Bean
    public RestClient forecastApi(@Value("${forecast.url}") String url) {
        var http = HttpClient.newBuilder().connectTimeout(Duration.ofMillis(500)).build();
        var requests = new JdkClientHttpRequestFactory(http);
        requests.setReadTimeout(Duration.ofMillis(300));
        return RestClient.builder().baseUrl(url).requestFactory(requests).build();
    }
}
```

```java ForecastService.java
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

@Service
public class ForecastService {
    private final RestClient forecastApi;

    public ForecastService(RestClient forecastApi) {
        this.forecastApi = forecastApi;
    }

    public Optional<String> find(String city) {
        try {
            String forecast = forecastApi.get()
                .uri("/forecasts/{city}", city)
                .retrieve()
                .body(String.class);
            return Optional.ofNullable(forecast);
        } catch (RestClientException e) {
            return Optional.empty();
        }
    }
}
```

```java hidden
import callers.Calls;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
class ForecastApp {
    static void main() throws IOException {
        var weather = HttpServer.create(new InetSocketAddress("localhost", 0), 0);
        weather.createContext("/", _ -> {}); // never responds
        weather.start();
        var url = "http://localhost:" + weather.getAddress().getPort();
        try (var app = SpringApplication.run(ForecastApp.class, "--forecast.url=" + url)) {
            var forecasts = app.getBean(ForecastService.class);
            Calls.show("forecasts.find(\"Lisbon\")", () -> forecasts.find("Lisbon"));
        } finally {
            weather.stop(0);
        }
    }
}
```

```output
Call: forecasts.find("Lisbon")
  Returned: Optional.empty
```

Create one client for each service that you call, as a bean like this one, because each service needs its own limits. Base them on how long the service normally takes. If nearly every response arrives within 200 milliseconds, waiting for ten seconds only makes your own users wait too.

Then decide what to do when the call fails. `RestClientException` covers a timeout as well as a response such as a 500. In both cases, the caller gets an empty `Optional`, so a page can show everything except the forecast.

## Try again when it can help

Many failures last only a moment. Spring Framework 7 can repeat a call for you, without another library. Put `@EnableResilientMethods` on a configuration class, and `@Retryable` on the method. The service in this example looks up exchange rates. The other server is too busy to respond to the first two requests, and later refuses `ABC`, because there's no such currency:

```java RateService.java
import org.springframework.resilience.annotation.Retryable;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException.TooManyRequests;
import org.springframework.web.client.HttpServerErrorException.ServiceUnavailable;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;

@Service
public class RateService {
    private final RestClient ratesApi;

    public RateService(RestClient ratesApi) {
        this.ratesApi = ratesApi;
    }

    @Retryable(
        includes = {
            ServiceUnavailable.class,
            TooManyRequests.class,
            ResourceAccessException.class
        },
        maxRetries = 3,
        delay = 100,
        multiplier = 2,
        jitter = 50)
    public String find(String currency) {
        return ratesApi.get()
            .uri("/rates/{currency}", currency)
            .retrieve()
            .body(String.class);
    }
}
```

```java hidden
import callers.Calls;
import com.sun.net.httpserver.*;
import java.io.IOException;
import java.io.PrintStream;
import java.net.InetSocketAddress;
import java.time.Duration;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.resilience.annotation.EnableResilientMethods;
import org.springframework.web.client.RestClient;

@EnableResilientMethods
@SpringBootApplication
class RatesApp {
    static void main() throws IOException {
        var rates = HttpServer.create(new InetSocketAddress("localhost", 0), 0);
        rates.createContext("/", new BusyAtFirst());
        rates.start();
        var url = "http://localhost:" + rates.getAddress().getPort();
        try (var app = SpringApplication.run(RatesApp.class, "--rates.url=" + url)) {
            var service = app.getBean(RateService.class);
            Calls.show("rates.find(\"EUR\")", () -> service.find("EUR"));
            Calls.show("rates.find(\"ABC\")", () -> service.find("ABC"));
        } finally {
            rates.stop(0);
        }
    }

    @Bean
    RestClient ratesApi(@Value("${rates.url}") String url) {
        var requests = new JdkClientHttpRequestFactory();
        requests.setReadTimeout(Duration.ofSeconds(2));
        return RestClient.builder().baseUrl(url).requestFactory(requests).build();
    }
}

/** Too busy for the first two requests, and knows only the euro. */
class BusyAtFirst implements HttpHandler {
    /** Shows each request at once, before the result of the call that sent it. */
    private static final PrintStream CONSOLE = System.out;

    private int requests = 0;

    @Override
    public void handle(HttpExchange exchange) throws IOException {
        requests += 1;
        var path = exchange.getRequestURI().getPath();
        if (requests <= 2) answer(exchange, HttpStatus.SERVICE_UNAVAILABLE, "");
        else if (path.equals("/rates/EUR")) answer(exchange, HttpStatus.OK, "1.08");
        else answer(exchange, HttpStatus.BAD_REQUEST, "");
    }

    private static void answer(HttpExchange exchange, HttpStatus status, String body) throws IOException {
        CONSOLE.println("  Request: GET " + exchange.getRequestURI()
            + ", response status: " + status.value() + " " + status.getReasonPhrase());
        exchange.sendResponseHeaders(status.value(), body.isEmpty() ? -1 : body.length());
        exchange.getResponseBody().write(body.getBytes());
        exchange.close();
    }
}
```

```output
Call: rates.find("EUR")
  Request: GET /rates/EUR, response status: 503 Service Unavailable
  Request: GET /rates/EUR, response status: 503 Service Unavailable
  Request: GET /rates/EUR, response status: 200 OK
  Returned: 1.08
Call: rates.find("ABC")
  Request: GET /rates/ABC, response status: 400 Bad Request
  Threw: BadRequest: 400 Bad Request: [no body]
```

The rate for the euro arrived with the third request. The one for `ABC` wasn't repeated, because a bad request fails in the same way every time. Retry only what may succeed later, which is what `includes` lists here: a 503 (the server is too busy), a 429 (you're asking too often), and a connection that was cut or timed out.

- **Make each pause longer and slightly random.** That's what `multiplier` and `jitter` do. Without them, all your servers try again at the same moment, and overload the other service just as it recovers.
- **Retry only what's safe to do twice.** A timeout doesn't tell you whether the work was done. Reading again does no harm. Before you repeat a payment, make sure that the other side recognizes the repeat, for example by an [idempotency key](/lessons/system-idempotency) that you send with it.
- **Retry in one place.** If three layers each try three times, one click becomes 27 calls.

`@Retryable` works through a [proxy](/lessons/spring-proxies), so a call from inside the same class isn't repeated.

## Call before the transaction starts

Inside a transaction, you'd hold a database connection for as long as the other service takes, including every retry. Make the call first, and save the result afterward. The lesson on [connection pools](/lessons/spring-connection-pools) shows what happens otherwise.
