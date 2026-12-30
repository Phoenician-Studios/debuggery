> A **test slice** is a test that starts only the part of a Spring application that it needs, such as one controller or the database layer. A **full application test**, marked `@SpringBootTest`, starts all of it.

The more of the application a test starts, the more it can prove, and the longer it takes. If every test starts everything, the suite soon takes so long that people run it less often. If no test starts Spring, nobody notices a wrong URL or a broken query until the application runs.

Many of your rules don't need Spring at all. When a service gets what it needs through its constructor, a test can call `new PriceService(...)` and finish in a millisecond. Start Spring when you want to check the part that Spring does: URLs, JSON, validation and queries.

## Test a controller

`@WebMvcTest` is the slice for controllers. It starts one controller and the parts of Spring that handle its requests, without services or a database. The controller in this example shows the paintings of a museum, and the test gives it a collection that knows only painting 1:

```java Painting.java
public record Painting(String title, int year) {}
```

```java Paintings.java
import java.util.Optional;

public interface Paintings {
    Optional<Painting> find(int id);
}
```

```java PaintingController.java
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
public class PaintingController {
    private final Paintings paintings;

    public PaintingController(Paintings paintings) {
        this.paintings = paintings;
    }

    @GetMapping("/paintings/{id}")
    public ResponseEntity<Painting> show(@PathVariable int id) {
        return ResponseEntity.of(paintings.find(id));
    }
}
```

```java PaintingControllerTest.java
import static org.assertj.core.api.Assertions.assertThat;

import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.HttpStatus;
import org.springframework.test.context.bean.override.convention.TestBean;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

@WebMvcTest(PaintingController.class)
class PaintingControllerTest {
    @Autowired
    MockMvcTester mvc;

    @TestBean
    Paintings paintings;

    /** Spring puts what this returns in the place of the real bean. */
    static Paintings paintings() {
        var harbor = new Painting("The Harbor", 1887);
        return id -> id == 1 ? Optional.of(harbor) : Optional.empty();
    }

    @Test
    void answers404ForAnUnknownOne() {
        assertThat(mvc.get().uri("/paintings/2")).hasStatus(HttpStatus.NOT_FOUND);
    }

    @Test
    void showsAPaintingAsJson() {
        assertThat(mvc.get().uri("/paintings/1"))
            .hasStatusOk()
            .bodyJson()
            .isEqualTo("""
                {
                  "title": "The Harbor",
                  "year": 1887
                }
                """);
    }

    @Test
    void wantsANumber() {
        assertThat(mvc.get().uri("/paintings/first")).hasStatus(HttpStatus.BAD_REQUEST);
    }
}
```

```java hidden
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
class MuseumApp {}
```

```output
✓ answers404ForAnUnknownOne()
✓ showsAPaintingAsJson()
✓ wantsANumber()
```

No server was started. `MockMvcTester` hands each request directly to Spring. The last test checks something that you didn't write yourself, and it's still worth having, because callers depend on that response too.

`@TestBean` replaces a bean with one that you create in the test. `@MockitoBean` does the same with a mock.

## Test with a database

If you add `@Transactional` to a test, Spring rolls back whatever the test did, so the next one starts with a clean database. That's convenient, but it can hide a real bug. In this club, every player needs a different nickname, and the database enforces it with a unique column:

```java Player.java
import jakarta.persistence.*;

@Entity
public class Player {
    @Id
    @GeneratedValue
    private Long id;

    @Column(unique = true)
    private String nickname;

    protected Player() {}

    public Player(String nickname) {
        this.nickname = nickname;
    }
}
```

```java PlayerRepository.java
import org.springframework.data.jpa.repository.JpaRepository;

public interface PlayerRepository extends JpaRepository<Player, Long> {}
```

```java PlayerRepositoryTest.java
import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@Transactional
class PlayerRepositoryTest {
    @Autowired
    PlayerRepository players;

    @Test
    void savesTwoPlayersWithOneNickname() {
        players.save(new Player("ace"));
        players.save(new Player("ace"));
    }

    @Test
    void sendsThemToTheDatabase() {
        players.save(new Player("ace"));
        players.save(new Player("ace"));
        assertThrows(DataIntegrityViolationException.class, players::flush);
    }

    @Test
    void startsWithNobody() {
        assertEquals(0, players.count());
    }
}
```

```java hidden
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
class ClubApp {}
```

```output
✓ savesTwoPlayersWithOneNickname()
✓ sendsThemToTheDatabase()
✓ startsWithNobody()
```

The first test passes, although the real application would refuse the second player. When the ids come from a sequence, as they do here, Hibernate holds back new rows until the transaction is about to commit, or a query needs them. (With an identity column, it inserts each row at `save`, because the database creates the id.) This transaction never commits, so the database never saw the rows. Call `flush()` before you check anything that the database should enforce, as the second test does.

A test like this also can't show you two other things:

- **Mistakes with lazy loading.** The test keeps the transaction open, so a relation loads without trouble. In the application, the same line throws a `LazyInitializationException` if the [persistence context](/lessons/spring-data-jpa) has been closed by then.
- **What happens after a commit,** such as a `@TransactionalEventListener`. It never runs.

For those, leave out `@Transactional` and delete the rows yourself.

## Use the same database as in production

The examples on this site use H2, a small database that runs in memory. Your application probably uses another one, such as PostgreSQL, and the two differ in their types, locks and many functions. A query that works in one can fail in the other.

Testcontainers solves this by starting the real database in Docker for the test. A `@Bean` with `@ServiceConnection` that returns a `PostgreSQLContainer` is all that Spring Boot needs to connect to it.

## Keep the tests fast

Starting Spring takes seconds, so Spring keeps a started application in its **context cache**, and uses it again for every test class with the same setup. A different set of `@MockitoBean` fields, properties or profiles is a new setup, and starts another application. So does `@DirtiesContext`.

If your tests have become slow, count how often the startup message appears in the output. A shared base class with one setup can often reduce that to a few.

A good mix has many plain tests for the rules, some slices for controllers and queries, and a few tests with everything running.

## Explain it

Answer out loud before you open the points: **what's the difference between `@WebMvcTest` and `@SpringBootTest`, and when do you use each?**

<details>
<summary>What a good answer covers</summary>

- `@SpringBootTest` starts the whole application. It can prove the most, and takes the longest.
- `@WebMvcTest` is a test slice. It starts one controller and what handles its requests, without services or a database. Use it for URLs, JSON, validation and status codes.
- The test replaces the services that the controller needs, with `@MockitoBean` or `@TestBean`.
- Rules in a service often need neither. Create the class with `new` and pass in what it needs.
- So write many plain tests, some slices, and a few tests with everything running.

</details>
