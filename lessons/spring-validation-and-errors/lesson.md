> **Validation** is the process of checking that incoming data meets your requirements before any code relies on it. In Spring, you put the rules on the class that receives the request, and `@Valid` on the parameter tells Spring to check them.

A form in the browser can prevent mistakes, but it can't protect the server, because anyone can call an API directly and send whatever they like. The server is the only place where your rules are certain to be applied. Checking the data as soon as it arrives also keeps the rest of the code simpler, because everything after that point can trust it.

## Check a request and report what's wrong

A restaurant takes bookings through an API. A booking needs a name and between 1 and 10 guests, and the largest free table tonight seats 6. The example sends three bookings: one that's fine, one with a blank name and 0 guests, and one for 9 people.

```java
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;
import java.net.URI;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.Collectors;

@SpringBootApplication
class BookingApp {
    static void main(String[] args) {
        try (var app = SpringApplication.run(BookingApp.class, args)) {
            var port = app.getEnvironment().getProperty("local.server.port");
            var client = RestClient.create("http://localhost:" + port);
            for (var booking : new Booking[] {
                new Booking("Mira", 2), new Booking(" ", 0), new Booking("Theo", 9)
            }) {
                String answer = client.post().uri("/bookings").body(booking)
                    .exchange((_, response) -> response.getStatusCode().value()
                        + " " + response.bodyTo(String.class));
                IO.println(answer);
            }
        }
    }
}

record Booking(@NotBlank String name, @Min(1) @Max(10) int guests) {}

class NoRoomException extends RuntimeException {
    NoRoomException(int guests) {
        super("There's no table for " + guests);
    }
}

@Service
class BookingService {
    private static final int LARGEST_FREE_TABLE = 6;
    private final AtomicInteger lastId = new AtomicInteger();

    int book(Booking booking) {
        if (booking.guests() > LARGEST_FREE_TABLE) throw new NoRoomException(booking.guests());
        return lastId.incrementAndGet();
    }
}

@RestController
class BookingController {
    private final BookingService bookings;

    BookingController(BookingService bookings) {
        this.bookings = bookings;
    }

    @PostMapping("/bookings")
    ResponseEntity<String> book(@Valid @RequestBody Booking booking) {
        var url = URI.create("/bookings/" + bookings.book(booking));
        return ResponseEntity.created(url).body("Booked for " + booking.name());
    }
}

@RestControllerAdvice
class ApiErrors {
    @ExceptionHandler
    ProblemDetail invalid(MethodArgumentNotValidException e) {
        String fields = e.getFieldErrors().stream()
            .map(error -> error.getField() + " " + error.getDefaultMessage())
            .sorted()
            .collect(Collectors.joining(", "));
        return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, fields);
    }

    @ExceptionHandler
    ProblemDetail noRoom(NoRoomException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, e.getMessage());
    }
}
```

```output
201 Booked for Mira
400 {"detail":"guests must be greater than or equal to 1, name must not be blank","status":400,"title":"Bad Request"}
409 {"detail":"There's no table for 9","status":409,"title":"Conflict"}
```

The second booking breaks two of the rules, so Spring answers with a 400 and never calls the controller. The third one follows the rules, but the restaurant has no table for it, so the service throws an exception that becomes a 409.

`@RestControllerAdvice` marks a class that turns exceptions into responses for every controller, so that none of them needs its own `try` and `catch`. `ProblemDetail` is Spring's class for the standard JSON format for errors, RFC 9457. Callers can then handle all of your errors in one place.

## Two kinds of errors

"Guests must be at least 1" concerns only the request itself. You can check it without looking anything up, so it belongs on the record, and the answer is a 400.

"There's no table for 9" depends on what else is going on in the restaurant. It's a rule of the business, so the service checks it, and reports it with an exception that has a name of its own. The controller doesn't need to know the rule, and any other code that books a table follows it too.

## Accept only what callers may change

`Booking` lists exactly what a request may contain. A record or class like this is called a **DTO**, a data transfer object. It's tempting to accept the class that you store in the database instead, because it already has all the fields. But then a caller can also send fields that your page never shows, such as `isAdmin` or `price`, and you might save them. This vulnerability is called **mass assignment**, and you prevent it by leaving those fields out of the DTO.

## Don't reveal how the application works

An exception that you didn't expect should produce a plain 500. Log the details under an id and give the caller only the id, so that you can find the entry when they report the problem. Stack traces, SQL and class names don't help an honest caller, and they show an attacker how your application is built.

## Rules that are easy to get wrong

- **Without `@Valid` on the parameter, nothing is checked.** The rules on the record have no effect, and there's no warning.
- **An object inside the record needs its own `@Valid`.** Without it, the rules of that object are skipped.
- **The three rules for missing text differ.** `@NotNull` accepts an empty string, `@NotEmpty` accepts a string of spaces, and `@NotBlank` accepts neither.
- **A missing `int` never reaches your rules.** Since Spring Boot 4, the request fails while the JSON is being read. The caller gets a 400 that doesn't name the field. Before that, the value silently became 0. To report it like any other mistake, use `Integer` with `@NotNull`.
