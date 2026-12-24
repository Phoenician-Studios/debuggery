> A **REST controller** is a class whose methods answer HTTP requests with data, usually JSON. In Spring, annotations such as `@GetMapping("/trails/{id}")` connect an HTTP method and an address to one of its methods.

Every request first reaches one servlet, the **`DispatcherServlet`**. It finds the method whose annotation matches, reads the arguments out of the request and calls it. `@RestController` says that what the method returns is the body of the response. A library called Jackson turns it into JSON.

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

`NewTrail` is a **DTO**, a data transfer object: a type that only describes what goes over the network. Keep it apart from your database entity. Otherwise a client can set columns you never meant to expose, and renaming a column breaks everyone who calls you.

A search that finds nothing returns an empty list and 200. Asking for one trail that doesn't exist returns 404, which is what `ofNullable` does with a null.

## Status codes worth knowing

| Code | Meaning                                                                        |
| ---- | ------------------------------------------------------------------------------ |
| 200  | OK. It worked, and the answer is in the body.                                  |
| 201  | Created. Something new exists, and the `Location` header says where.           |
| 204  | No content. It worked and there's no body, such as after a delete.             |
| 400  | Bad request. It's malformed or breaks a rule, and the sender has to change it. |
| 401  | Unauthorized. The sender isn't signed in, despite the name.                    |
| 403  | Forbidden. The sender is known and isn't allowed to do this.                   |
| 404  | Not found.                                                                     |
| 409  | Conflict. It clashes with what's already there.                                |
| 500  | Internal server error. The server failed, and the request may have been fine.  |

## Safe and idempotent methods

A method is **safe** if it only reads, like `GET`. It's **idempotent** if sending the same request several times leaves the server in the same state as sending it once.

| Method   | Used to                    | Safe | Idempotent |
| -------- | -------------------------- | ---- | ---------- |
| `GET`    | Read                       | Yes  | Yes        |
| `PUT`    | Replace the whole thing    | No   | Yes        |
| `DELETE` | Remove                     | No   | Yes        |
| `POST`   | Create, or start something | No   | No         |
| `PATCH`  | Change a part              | No   | No         |

It matters when a connection drops. The client can't tell whether the request arrived, and it can only send it again without risk if the method is idempotent. For `POST`, the server has to recognize the repeat, for example by an [idempotency key](/#/lessons/system-idempotency).

## Keep it thin

A controller's work is reading the request and choosing the answer. The rules belong in a service that knows nothing about HTTP. This example keeps its trails in a map to stay short. A real one would ask a service, which would ask a repository.

## Explain it

Answer out loud before you open the points: **what's the difference between `PUT` and `POST`?**

<details>
<summary>What a good answer covers</summary>

- `PUT` goes to the address of the thing itself and replaces it with what you send.
- `POST` goes to a collection or an action, and the server decides the address of what it creates.
- `PUT` is idempotent: sending it twice gives the same result as once. `POST` isn't, and may create two.
- So a client can repeat a `PUT` after a timeout. Repeating a `POST` needs help, such as an idempotency key.

</details>
