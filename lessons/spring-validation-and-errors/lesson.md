> **Validation** is checking that incoming data follows your rules before your code uses it. In Spring, the rules go on the record that receives the request, and `@Valid` on the parameter makes Spring check them.

If a rule is broken, Spring answers 400 and your method never runs.

A class marked `@RestControllerAdvice` turns exceptions into answers for every controller, so none of them needs its own `try` and `catch`.

```java
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.*;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;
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

@RestController
class BookingController {
    @PostMapping("/bookings")
    String book(@Valid @RequestBody Booking booking) {
        if (booking.guests() > 6) throw new NoRoomException(booking.guests());
        return "Booked for " + booking.name();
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
200 Booked for Mira
400 {"detail":"guests must be greater than or equal to 1, name must not be blank","status":400,"title":"Bad Request"}
409 {"detail":"There's no table for 9","status":409,"title":"Conflict"}
```

`ProblemDetail` is a standard shape for errors in JSON, so callers can handle all of yours in one place.

## Accept only what callers may change

`Booking` lists exactly what a request may contain. A record or class like this is called a **DTO**, a data transfer object. It's tempting to accept the class you store instead, because it has all the fields already. Then a caller can also send the ones your page never shows, such as `isAdmin` or `price`, and you may save them. This is called **mass assignment**. The fields that callers can't change belong in the stored class only.

## Two kinds of wrong

"Guests has to be at least 1" is about the request on its own. You can check it without looking anything up, so it goes on the record and answers 400. "There's no table for 9" depends on what else is going on. It's a rule of the business, so it belongs in the service, as an exception with a name.

## What not to send back

An exception you didn't expect should end in a plain 500. Log the details on your side with an id, and give the caller the id. Stack traces, SQL and class names tell an attacker how the application is built, and tell everyone else nothing.

## Easy to miss

- Without `@Valid` on the parameter, the rules on the record do nothing, and nobody warns you.
- An object inside the record needs its own `@Valid` on that field, or its rules are skipped.
- `@NotNull` accepts an empty string, `@NotEmpty` accepts a string of spaces, and `@NotBlank` accepts neither.
- A missing `int` arrives as 0. Use `Integer` with `@NotNull` when leaving it out should be an error.
