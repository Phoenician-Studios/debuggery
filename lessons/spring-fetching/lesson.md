> The **N+1 query problem** is when code runs one query to load a list and then one more for each item in it. A page that lists 100 items sends 101 queries.

JPA makes it easy to cause. It can load related objects at the moment you touch them, which is called lazy loading, and nothing in the code shows that it goes to the database.

The example has choirs with singers, and counts the queries. The interesting part is `ChoirReport` at the end. `oneByOne` loads the choirs and then touches the singers of each. `together` uses a query that asks for both.

```java
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import jakarta.persistence.*;
import org.hibernate.SessionFactory;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;

@SpringBootApplication
class ChoirApp {
    static void main(String[] args) {
        try (var app = SpringApplication.run(ChoirApp.class, args)) {
            var choirs = app.getBean(ChoirRepository.class);
            for (var name : List.of("Alto", "Bella", "Corda", "Dolce")) {
                choirs.save(new Choir(name, List.of(name + " 1", name + " 2")));
            }

            var report = app.getBean(ChoirReport.class);
            var statistics = app.getBean(EntityManagerFactory.class)
                .unwrap(SessionFactory.class).getStatistics();
            statistics.setStatisticsEnabled(true);

            IO.println(report.oneByOne());
            IO.println(statistics.getPrepareStatementCount() + " queries");

            statistics.clear();
            IO.println(report.together());
            IO.println(statistics.getPrepareStatementCount() + " query");
        }
    }
}

@Entity
class Choir {
    @Id
    @GeneratedValue
    Long id;
    String name;
    @OneToMany(cascade = CascadeType.ALL)
    @JoinColumn(name = "choir_id")
    List<Singer> singers = new ArrayList<>();

    protected Choir() {}

    Choir(String name, List<String> singers) {
        this.name = name;
        for (var singer : singers) this.singers.add(new Singer(singer));
    }
}

@Entity
class Singer {
    @Id
    @GeneratedValue
    Long id;
    String name;

    protected Singer() {}

    Singer(String name) {
        this.name = name;
    }
}

interface ChoirRepository extends JpaRepository<Choir, Long> {
    @Query("select c from Choir c left join fetch c.singers")
    List<Choir> findAllWithSingers();
}

@Service
class ChoirReport {
    private final ChoirRepository choirs;

    ChoirReport(ChoirRepository choirs) {
        this.choirs = choirs;
    }

    @Transactional(readOnly = true)
    public int oneByOne() {
        return count(choirs.findAll());
    }

    @Transactional(readOnly = true)
    public int together() {
        return count(choirs.findAllWithSingers());
    }

    private int count(List<Choir> choirs) {
        return choirs.stream().mapToInt(choir -> choir.singers.size()).sum();
    }
}
```

```output
8
5 queries
8
1 query
```

One query for the choirs and one more for each of the four. That's why it's called the N+1 problem. With four choirs nobody notices. With 400 choirs and a database that's a millisecond or two away, the page takes most of a second, and no single query looks slow.

`join fetch`, in `findAllWithSingers`, asks for both in one go.

## Which fix?

- **`join fetch` in a query**, or `@EntityGraph(attributePaths = "singers")` on a repository method. Good for one list of related things.
- **`@BatchSize(size = 50)`** on the field, or `hibernate.default_batch_fetch_size` for the whole application. The related rows come in groups of 50, so 400 choirs take 9 queries. It's a good safety net.
- **A query that returns just what the page needs.** Here that's `select c.name, count(s) from Choir c left join c.singers s group by c.name`. For a report or a list on a screen, this is often the best answer: one query, and no entities at all.

## Traps

**Fetching two lists at once** gives you every combination. A choir with 30 singers and 20 songs comes back as 600 rows. Fetch one list, and let the other come in batches.

**Fetching a list and asking for a page** doesn't work the way you'd hope. The database can't cut off after 20 choirs when each is spread over many rows, so Hibernate reads all of them and cuts in memory. Get the 20 ids first, then load those with their singers.

**`FetchType.EAGER` isn't a fix.** It loads the relation every time, for every caller, and `findAll` still sends one query for each. `@ManyToOne` and `@OneToOne` are eager unless you say otherwise, so say `fetch = FetchType.LAZY` on them.

**`LazyInitializationException`** means you touched a relation after the transaction had ended. Load what you need inside the service and return a record. Don't make the relation eager to get rid of the error.

## Explain it

Answer out loud before you open the points: **what is the N+1 query problem, and how do you fix it?**

<details>
<summary>What a good answer covers</summary>

- One query loads a list, and then one more runs for each item, usually because of lazy loading.
- It's fast with a little test data and slow in production, and no single query looks slow.
- You find it by counting or logging the queries of one request.
- Fix it with `join fetch` or an entity graph, by loading in batches, or with a query that returns only what the page needs.
- Eager loading isn't a fix. It loads the data for every caller, and can still send one query for each item.

</details>
