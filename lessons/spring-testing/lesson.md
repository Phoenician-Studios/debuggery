> A **test slice** is a test that starts only the part of a Spring application it needs, such as one controller or the database layer. A **full application test**, marked `@SpringBootTest`, starts all of it.

Most of your rules don't need Spring to be tested at all. If a service gets what it needs through its constructor, a test can call `new PriceService(...)` and be done in a millisecond. Start Spring when Spring's part of the work is what you want to check: addresses, JSON, validation, queries.

The slice for a controller is `@WebMvcTest`. It starts one controller and everything between it and the browser, without services or a database.

```java
import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.HttpStatus;
import org.springframework.test.context.bean.override.convention.TestBean;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@SpringBootApplication
class MuseumApp {}

record Painting(String title, int year) {}

interface Paintings {
    Painting find(int id);
}

@RestController
class PaintingController {
    private final Paintings paintings;

    PaintingController(Paintings paintings) {
        this.paintings = paintings;
    }

    @GetMapping("/paintings/{id}")
    Painting show(@PathVariable int id) {
        var painting = paintings.find(id);
        if (painting == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        return painting;
    }
}

@WebMvcTest(PaintingController.class)
class PaintingControllerTest {
    @Autowired
    MockMvcTester browser;

    @TestBean
    Paintings paintings;

    /** Spring puts what this returns in the place of the real bean. */
    static Paintings paintings() {
        return id -> id == 1 ? new Painting("The Harbor", 1887) : null;
    }

    @Test
    void answers404ForAnUnknownOne() {
        assertThat(browser.get().uri("/paintings/2")).hasStatus(HttpStatus.NOT_FOUND);
    }

    @Test
    void showsAPaintingAsJson() {
        assertThat(browser.get().uri("/paintings/1"))
            .hasStatusOk()
            .bodyJson()
            .isEqualTo("{\"title\": \"The Harbor\", \"year\": 1887}");
    }

    @Test
    void wantsANumber() {
        assertThat(browser.get().uri("/paintings/first")).hasStatus(HttpStatus.BAD_REQUEST);
    }
}
```

```output
✓ answers404ForAnUnknownOne()
✓ showsAPaintingAsJson()
✓ wantsANumber()
```

No server was started. `MockMvcTester` hands the request straight to Spring. The last test is about something you didn't write yourself, and it's worth having: it's what your callers get.

`@TestBean` replaces a bean with one that you make. `@MockitoBean` does the same with a mock.

## With a database

`@SpringBootTest` starts everything. Put `@Transactional` on the test, and Spring rolls back whatever it did, so the next one starts clean. That's handy, and it hides things.

```java
import static org.junit.jupiter.api.Assertions.*;

import jakarta.persistence.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

@SpringBootApplication
class ClubApp {}

@Entity
class Player {
    @Id
    @GeneratedValue
    Long id;
    @Column(unique = true)
    String nickname;

    protected Player() {}

    Player(String nickname) {
        this.nickname = nickname;
    }
}

interface PlayerRepository extends JpaRepository<Player, Long> {}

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

```output
✓ savesTwoPlayersWithOneNickname()
✓ sendsThemToTheDatabase()
✓ startsWithNobody()
```

The first test is green, and the real application would refuse the second player. JPA keeps new rows to itself until the transaction is about to commit, or a query needs them. This transaction never commits, so the database was never asked. Call `flush()` before you check anything about what was saved.

Two more things that such a test can't show:

- **Lazy loading.** The test keeps the transaction open, so a relation loads without trouble. In the application, the same line throws `LazyInitializationException`.
- **What happens after a commit**, such as a `@TransactionalEventListener`. It never runs.

For those, leave `@Transactional` off and delete the rows yourself.

## The same database as in production

The examples on this site use H2, a small database that lives in memory. Yours is probably PostgreSQL, and the two disagree about types, locks and many functions. With Testcontainers, a test starts the real one in Docker. A `@Bean` with `@ServiceConnection` that returns a `PostgreSQLContainer` is all Spring Boot needs to connect to it.

## Keep them quick

Starting Spring takes seconds, so it keeps a started application and uses it again for every test class with the same setup. Each different set of `@MockitoBean` fields, properties or profiles is a new setup, and starts another. So does `@DirtiesContext`. If your tests got slow, count how often the start-up message appears. Often a shared base class with one setup brings it down from forty to three.

A good mix has many plain tests for the rules, some slices for controllers and queries, and a few with everything running.
