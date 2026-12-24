> A **REST controller** is a class whose methods answer HTTP requests with data, usually JSON. In Spring, annotations such as `@GetMapping("/trails/{id}")` connect an HTTP method and an address to one of its methods.

Spring reads the values out of the request, calls the method, and turns what you return into JSON.

The example starts the application and then calls it over HTTP, the way a browser would.

```java
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;
import java.net.URI;
import java.util.*;
import java.util.concurrent.ConcurrentSkipListMap;
import java.util.concurrent.atomic.AtomicLong;

@SpringBootApplication
class TrailsApp {
    static void main(String[] args) {
        try (var app = SpringApplication.run(TrailsApp.class, args)) {
            var port = app.getEnvironment().getProperty("local.server.port");
            var client = RestClient.create("http://localhost:" + port);

            var created = client.post().uri("/trails")
                .body(new NewTrail("Ridge Walk", 12))
                .retrieve()
                .toBodilessEntity();
            IO.println(created.getStatusCode());
            IO.println(created.getHeaders().getLocation());
            IO.println(client.get().uri("/trails/1").retrieve().body(String.class));
            IO.println(client.get().uri("/trails?maxKm=5").retrieve().body(String.class));
        }
    }
}

record NewTrail(String name, int km) {}
record Trail(long id, String name, int km) {}

@RestController
@RequestMapping("/trails")
class TrailController {
    private final Map<Long, Trail> trails = new ConcurrentSkipListMap<>();
    private final AtomicLong lastId = new AtomicLong();

    @PostMapping
    ResponseEntity<Trail> create(@RequestBody NewTrail request) {
        var trail = new Trail(lastId.incrementAndGet(), request.name(), request.km());
        trails.put(trail.id(), trail);
        var address = URI.create("/trails/" + trail.id());
        return ResponseEntity.created(address).body(trail);
    }

    @GetMapping("/{id}")
    ResponseEntity<Trail> find(@PathVariable long id) {
        return ResponseEntity.ofNullable(trails.get(id));
    }

    @GetMapping
    List<Trail> list(@RequestParam(defaultValue = "100") int maxKm) {
        return trails.values().stream()
            .filter(trail -> trail.km() <= maxKm)
            .toList();
    }
}
```

```output
201 CREATED
/trails/1
{"id":1,"name":"Ridge Walk","km":12}
[]
```

- `@PathVariable` is part of the address. It says which thing you mean.
- `@RequestParam` comes after the `?`. It filters, sorts or picks a page.
- `@RequestBody` is the JSON that was sent, read into a record.

A search that finds nothing returns an empty list and 200. Asking for one trail that doesn't exist returns 404, which is what `ofNullable` does with a null.

## Status codes worth knowing

| Code | Say it when                                                             |
| ---- | ----------------------------------------------------------------------- |
| 200  | It worked, and here's the answer.                                       |
| 201  | It worked and something new exists. Say where in the `Location` header. |
| 204  | It worked and there's nothing to say, such as after a delete.           |
| 400  | The request makes no sense. The sender has to change it.                |
| 401  | We don't know who you are.                                              |
| 403  | We know who you are, and you can't do this.                             |
| 404  | There's no such thing.                                                  |
| 409  | It clashes with what's already there.                                   |
| 500  | Our fault.                                                              |

## PUT, POST and trying again

Sending the same `GET`, `PUT` or `DELETE` twice should leave things as they'd be after once. `POST` gives no such promise, and sending it twice may create two trails. That matters, because a phone that loses its signal can't tell whether the first request arrived.

## Keep it thin

A controller's work is reading the request and choosing the answer. The rules belong in a service that knows nothing about HTTP. This example keeps its trails in a map to stay short. A real one would ask a service, which would ask a repository.
