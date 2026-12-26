> **Validation** is the process of checking that incoming data meets your requirements before any code relies on it. In Spring, you put the rules on the class that receives the request, and `@Valid` on the parameter tells Spring to check them.

A form in the browser can prevent mistakes, but it can't protect the server, because anyone can call an API directly and send whatever they like. The server is the only place where your rules are certain to be applied. Checking the data as soon as it arrives also keeps the rest of the code simpler, because everything after that point can trust it.

## Check a request and report what's wrong

A restaurant takes bookings through an API. A booking needs a name and between 1 and 10 guests, and the largest free table tonight seats 6. The example shows the response to three bookings: one that's fine, one with a blank name and 0 guests, and one for 9 people.

```java NewBooking.java
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public record NewBooking(@NotBlank String name, @Min(1) @Max(10) int guests) {}
```

```java Booking.java
public record Booking(int id, String name, int guests) {}
```

```java BookingController.java
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
public class BookingController {
    private final BookingService bookings;

    public BookingController(BookingService bookings) {
        this.bookings = bookings;
    }

    @PostMapping("/bookings")
    @ResponseStatus(HttpStatus.CREATED)
    public Booking book(@Valid @RequestBody NewBooking request) {
        return bookings.book(request);
    }
}
```

```java BookingService.java
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.stereotype.Service;

@Service
public class BookingService {
    private static final int LARGEST_FREE_TABLE = 6;
    private final AtomicInteger lastId = new AtomicInteger();

    public Booking book(NewBooking request) {
        if (request.guests() > LARGEST_FREE_TABLE) {
            throw new NoTableException(request.guests());
        }
        return new Booking(lastId.incrementAndGet(), request.name(), request.guests());
    }
}
```

```java NoTableException.java
public class NoTableException extends RuntimeException {
    public NoTableException(int guests) {
        super("There's no table for " + guests);
    }
}
```

```java ApiErrors.java
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ApiErrors {
    @ExceptionHandler
    public ProblemDetail invalid(MethodArgumentNotValidException e) {
        String fields = e.getFieldErrors().stream()
            .map(error -> error.getField() + " " + error.getDefaultMessage())
            .sorted()
            .collect(Collectors.joining(", "));
        return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, fields);
    }

    @ExceptionHandler
    public ProblemDetail noTable(NoTableException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, e.getMessage());
    }
}
```

```java hidden
import callers.Requests;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
class BookingApp {
    static void main(String[] args) {
        try (var requests = Requests.to(BookingApp.class)) {
            requests.post("/bookings", """
                {"name":"Mira","guests":2}""");
            requests.post("/bookings", """
                {"name":" ","guests":0}""");
            requests.post("/bookings", """
                {"name":"Theo","guests":9}""");
        }
    }
}
```

```output
Request: POST /bookings
Request body:
  {
    "name": "Mira",
    "guests": 2
  }
Response status: 201 Created
Response body:
  {
    "id": 1,
    "name": "Mira",
    "guests": 2
  }

Request: POST /bookings
Request body:
  {
    "name": " ",
    "guests": 0
  }
Response status: 400 Bad Request
Response body:
  {
    "detail": "guests must be greater than or equal to 1, name must not be blank",
    "status": 400,
    "title": "Bad Request"
  }

Request: POST /bookings
Request body:
  {
    "name": "Theo",
    "guests": 9
  }
Response status: 409 Conflict
Response body:
  {
    "detail": "There's no table for 9",
    "status": 409,
    "title": "Conflict"
  }
```

The second booking breaks two of the rules, so Spring responds with a 400 and never calls the controller. The third one follows the rules, but the restaurant has no table for it, so the service throws an exception that becomes a 409.

`@RestControllerAdvice` marks a class that turns exceptions into responses for every controller, so that none of them needs its own `try` and `catch`. `ProblemDetail` is Spring's class for the standard JSON format for errors, RFC 9457. Callers can then handle all of your errors in one place.

## Two kinds of errors

"Guests must be at least 1" concerns only the request itself. You can check it without looking anything up, so it belongs on the record, and the response is a 400.

"There's no table for 9" depends on what else is going on in the restaurant. It's a rule of the business, so the service checks it, and reports it with an exception that has a name of its own. The controller doesn't need to know the rule, and any other code that books a table follows it too.

## Accept only what callers may change

`NewBooking` lists exactly what a request may contain. A record or class like this is called a **DTO**, a data transfer object. It's tempting to accept the class that you store in the database instead, because it already has all the fields. But then a caller can also send fields that your page never shows, such as `isAdmin` or `price`, and you might save them. This vulnerability is called **mass assignment**, and you prevent it by leaving those fields out of the DTO.

## Don't reveal how the application works

An exception that you didn't expect should produce a plain 500. Log the details under an id and give the caller only the id, so that you can find the entry when they report the problem. Stack traces, SQL and class names don't help an honest caller, and they show an attacker how your application is built.

## Rules that are easy to get wrong

- **Without `@Valid` on the parameter, nothing is checked.** The rules on the record have no effect, and there's no warning.
- **An object inside the record needs its own `@Valid`.** Without it, the rules of that object are skipped.
- **The three rules for missing text differ.** `@NotNull` accepts an empty string, `@NotEmpty` accepts a string of spaces, and `@NotBlank` accepts neither.
- **A missing `int` never reaches your rules.** Since Spring Boot 4, the request fails while the JSON is being read. The caller gets a 400 that doesn't name the field. Before that, the value silently became 0. To report it like any other mistake, use `Integer` with `@NotNull`.
