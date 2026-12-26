> A **REST controller** is a class that handles HTTP requests and responds with data, usually JSON, rather than a web page. In Spring, annotations such as `@GetMapping("/trails/{id}")` map each request to one of its methods.

Other programs depend on your controllers. A website, a mobile app and another team's service may all call the same endpoint, and none of them changes on the day that you release. The URLs, the status codes and the fields in the JSON form a contract with them, and once somebody relies on it, it's hard to change.

## From a request to a method

A hiking club offers its trails through an API. A trail has an id, a name and a length in kilometers. A client can add one, look one up by its id, and search by length. The controller only deals with HTTP. It leaves the work to `TrailService`, an ordinary class that stores the trails and isn't shown here.

```java Trail.java
public record Trail(long id, String name, int km) {}
```

```java NewTrail.java
public record NewTrail(String name, int km) {}
```

```java TrailController.java
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/trails")
public class TrailController {
    private final TrailService trails;

    public TrailController(TrailService trails) {
        this.trails = trails;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Trail create(@RequestBody NewTrail request) {
        return trails.add(request);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Trail> find(@PathVariable long id) {
        return ResponseEntity.of(trails.find(id));
    }

    @GetMapping
    public List<Trail> list(@RequestParam(defaultValue = "100") int maxKm) {
        return trails.upTo(maxKm);
    }
}
```

```java hidden
import java.util.*;
import java.util.concurrent.ConcurrentSkipListMap;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.stereotype.Service;
import callers.Requests;

@SpringBootApplication
class TrailsApp {
    static void main(String[] args) {
        try (var requests = Requests.to(TrailsApp.class)) {
            requests.post("/trails", """
                {"name":"Ridge Walk","km":12}""");
            requests.get("/trails/1");
            requests.get("/trails/7");
            requests.get("/trails?maxKm=5");
        }
    }
}

@Service
class TrailService {
    private final Map<Long, Trail> trails = new ConcurrentSkipListMap<>();
    private final AtomicLong lastId = new AtomicLong();

    Trail add(NewTrail trail) {
        var added = new Trail(lastId.incrementAndGet(), trail.name(), trail.km());
        trails.put(added.id(), added);
        return added;
    }

    Optional<Trail> find(long id) {
        return Optional.ofNullable(trails.get(id));
    }

    List<Trail> upTo(int km) {
        return trails.values().stream().filter(trail -> trail.km() <= km).toList();
    }
}
```

```output
Request: POST /trails
Request body:
  {
    "name": "Ridge Walk",
    "km": 12
  }
Response status: 201 Created
Response body:
  {
    "id": 1,
    "name": "Ridge Walk",
    "km": 12
  }

Request: GET /trails/1
Response status: 200 OK
Response body:
  {
    "id": 1,
    "name": "Ridge Walk",
    "km": 12
  }

Request: GET /trails/7
Response status: 404 Not Found

Request: GET /trails?maxKm=5
Response status: 200 OK
Response body:
  []
```

Every request first reaches one servlet, the **`DispatcherServlet`**. It finds the method whose annotation matches, reads the arguments out of the request and calls it. `@RestController` tells Spring that the return value is the body of the response, and a library called Jackson converts it to JSON.

An annotation on each argument says where it comes from:

- `@PathVariable` is a part of the path, and identifies the **resource** that the request is about, here one trail.
- `@RequestParam` is a query parameter, after the `?`. Use it to filter, sort or choose a page.
- `@RequestBody` is the JSON in the body of the request, converted into an object.

`NewTrail` is a **DTO**, a data transfer object, which is a type that describes only what goes over the network. Keep it separate from the entity that you store in the database. If you accept the entity itself, a client can set columns that you never meant to expose, and renaming a column breaks everyone who calls you.

The last request searches for trails of up to 5 km and finds none. Its response is an empty list with status 200, because an empty result is a valid answer to a search. Trail 7 is different. There's no resource at that URL, so the response is a 404. `find` returns an `Optional`, and `ResponseEntity.of` turns an empty one into that 404.

## Choose the status code

Clients use the status code to decide what to do next, so an error that arrives with status 200 is easily treated as a success. These are the codes that you'll need most:

| Code | Name                  | Meaning                                                |
| ---- | --------------------- | ------------------------------------------------------ |
| 200  | OK                    | It worked, and the result is in the body               |
| 201  | Created               | A new resource exists, and the body usually holds it   |
| 204  | No Content            | It worked, and there's no body, such as after a delete |
| 400  | Bad Request           | The request is malformed or breaks a rule              |
| 401  | Unauthorized          | The caller isn't signed in, despite the name           |
| 403  | Forbidden             | The caller is known, and isn't allowed to do this      |
| 404  | Not Found             | There's no resource at this URL                        |
| 409  | Conflict              | The request clashes with what's already there          |
| 500  | Internal Server Error | The server failed, and the request may have been fine  |

The first digit already says where the problem is. A 4xx means that it's in the request, and a 5xx means that it's in the server.

With a 201, HTTP also recommends a `Location` header with the URL of the new resource, and `ResponseEntity.created(url)` sets it. Many APIs leave it out and return the resource with its id, as `create` does.

## Safe and idempotent methods

When a connection drops, a client can't tell whether its request arrived. Whether it can send the request again depends on two properties of the HTTP method. A **safe** method only reads. An **idempotent** method leaves the server in the same state whether you send the request once or several times.

| Method   | Used to                               | Safe | Idempotent |
| -------- | ------------------------------------- | ---- | ---------- |
| `GET`    | Read a resource                       | Yes  | Yes        |
| `PUT`    | Replace the resource                  | No   | Yes        |
| `DELETE` | Delete the resource                   | No   | Yes        |
| `POST`   | Create a resource, or start an action | No   | No         |
| `PATCH`  | Change a part of the resource         | No   | No         |

A `PUT` goes to the URL of the resource itself, such as `/trails/1`, so repeating it replaces the same trail with the same data. A `POST` goes to the collection, such as `/trails`, and the server chooses the URL of the new resource, so repeating it may create a second trail. To make a `POST` safe to repeat, the server has to recognize the second one, for example by an [idempotency key](/lessons/system-idempotency).

## Keep the controller thin

A controller should only read the request and choose the response. The rules of the business belong in a service that knows nothing about HTTP, so that you can test them without a web request, and call them from somewhere else, such as a scheduled job. That's why `TrailController` receives a `TrailService` in its constructor and only knows its methods. The service would in turn call a repository, which talks to the database.

## Explain it

Answer out loud before you open the points: **what's the difference between `PUT` and `POST`?**

<details>
<summary>What a good answer covers</summary>

- `PUT` goes to the URL of the resource itself, and replaces it with what you send.
- `POST` goes to a collection or an action, and the server chooses the URL of what it creates.
- `PUT` is idempotent, so sending it twice has the same result as sending it once. `POST` isn't, and may create two.
- That's why a client can repeat a `PUT` after a timeout. Repeating a `POST` safely needs help from the server, such as an idempotency key.

</details>
