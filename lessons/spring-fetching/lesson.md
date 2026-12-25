> The **N+1 query problem** is a performance problem in which code runs one query to load a list, and then one more query for each item in it. A page that lists 100 items sends 101 queries.

It's a common reason why a page that was fast during development is slow in production. Each query takes only a millisecond or two, so none of them stands out when you look for slow queries. The time is in their number, which grows with the data.

JPA makes the problem easy to cause. It can load related objects at the moment you first use them, which is called **lazy loading**, and nothing in the code shows that such a line goes to the database.

## Count the queries

A page shows how many singers there are in a group of four choirs. In this example, look at `ChoirReport` near the end. `oneByOne` loads the choirs and then uses the singers of each one, while `together` calls a query that asks for both. The rest of the code creates the data and counts the queries.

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

The first method sent one query for the choirs, and one more for each of the four. The second method needed only one, because `join fetch` in `findAllWithSingers` loads the choirs and their singers together.

With four choirs, nobody notices the difference. With 400 choirs, and a database that's a millisecond or two away, the first method takes most of a second. To find such a page in your own application, count or log the queries of a single request.

## Choose a fix

- **Load both in one query,** with `join fetch`, or with `@EntityGraph(attributePaths = "singers")` on a repository method. This works well for one list of related objects.
- **Load the related rows in batches,** with `@BatchSize(size = 50)` on the field, or `hibernate.default_batch_fetch_size` for the whole application. The singers then arrive for 50 choirs at a time, so 400 choirs take 9 queries. The setting for the whole application is a good safety net, because it also covers the places that you haven't noticed.
- **Select only what the page needs.** Here, that's `select c.name, count(s) from Choir c left join c.singers s group by c.name`. For a report or a list on a screen, this is often the best choice, because it takes one query and creates no entities at all.

## Fixes that cause new problems

- **Fetching two lists in one query** returns every combination. A choir with 30 singers and 20 songs comes back as 600 rows. Fetch one of the lists, and let the other one load in batches.
- **Fetching a list and asking for one page of it** makes Hibernate read everything. Each choir is spread over several rows, so the database can't stop after 20 choirs, and Hibernate selects the page in memory. Load the 20 ids first, and then those choirs with their singers.
- **`FetchType.EAGER`** loads the relation for every caller, whether they need it or not, and `findAll` still sends one query for each. `@ManyToOne` and `@OneToOne` are eager by default, so set `fetch = FetchType.LAZY` on them.
- **Making a relation eager because of a `LazyInitializationException`** hides the real mistake. The exception means that you used the relation after the persistence context had closed, usually at the end of the transaction. Load what you need inside the service, and return a record.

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
