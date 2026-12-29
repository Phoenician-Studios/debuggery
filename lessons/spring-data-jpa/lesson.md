> **JPA** is the Java standard for mapping objects to the rows of a database table. **Spring Data JPA** builds on it, and generates the code for common queries from an interface that you declare.

Without JPA, every query needs code that fills in the parameters, reads the columns and builds the objects. JPA does that for you, and it also writes changed objects back to the database.

In return, SQL gets sent at moments that you can't see in the code. Much of the trouble people have with JPA, from a change that's never saved to a page that sends hundreds of queries, comes from not knowing when that happens.

## Entities and repositories

An **entity** is a class whose objects correspond to the rows of a table. A **repository** is an interface that lists the queries you need, and Spring creates the class that implements it. The SQL itself comes from **Hibernate**, the JPA implementation that Spring Boot uses.

An application reminds people to water their plants, and stores how many days each plant can wait. The table has three plants: a fern that needs water every 3 days, a cactus that can wait 21, and basil that needs it daily. The application looks for the ones that can't wait a week:

```java Plant.java
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;

@Entity
public class Plant {
    @Id
    @GeneratedValue
    private Long id;

    private String name;
    private int waterEveryDays;

    protected Plant() {}

    public Plant(String name, int waterEveryDays) {
        this.name = name;
        this.waterEveryDays = waterEveryDays;
    }

    @Override
    public String toString() {
        return name;
    }
}
```

```java PlantRepository.java
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface PlantRepository extends JpaRepository<Plant, Long> {
    Optional<Plant> findByName(String name);

    List<Plant> findByWaterEveryDaysLessThanOrderByName(int days);

    @Query("select max(p.waterEveryDays) from Plant p")
    int longestWait();
}
```

```java hidden
import callers.Calls;
import java.util.List;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
class GardenApp {
    static void main(String[] args) {
        try (var app = SpringApplication.run(GardenApp.class, args)) {
            var plants = app.getBean(PlantRepository.class);
            plants.saveAll(List.of(
                new Plant("fern", 3), new Plant("cactus", 21), new Plant("basil", 1)));

            Calls.show("plants.count()", () -> plants.count());
            Calls.show("plants.findByName(\"orchid\")", () -> plants.findByName("orchid"));
            Calls.show("plants.findByWaterEveryDaysLessThanOrderByName(7)",
                () -> plants.findByWaterEveryDaysLessThanOrderByName(7));
            Calls.show("plants.longestWait()", () -> plants.longestWait());
        }
    }
}
```

```output
Call: plants.count()
  Returned: 3
Call: plants.findByName("orchid")
  Returned: Optional.empty
Call: plants.findByWaterEveryDaysLessThanOrderByName(7)
  Returned: [basil, fern]
Call: plants.longestWait()
  Returned: 21
```

Spring derives the query from the name `findByWaterEveryDaysLessThanOrderByName`. It checks the name at startup, so a typo stops the application from starting instead of failing later. When a name becomes too long to read, write the query yourself with `@Query`. The language is called JPQL. It looks like SQL, but it refers to classes and fields instead of tables and columns.

JPA creates the object with the no-argument constructor and sets the fields afterward. That's why an entity can't be a record: a record is final, and its fields can't be reassigned.

## The persistence context

JPA keeps track of the entities that you load. The set of tracked entities is called the **persistence context**, and it normally lasts for one transaction. It has two effects:

- **Each row has one object.** If you load the same id twice in a transaction, you get the same object, without a second query.
- **Changes are saved by themselves.** JPA remembers what each entity looked like when it was loaded. Before the transaction commits, it compares, and sends an `update` for the ones that changed.

That comparison is called **dirty checking**, and sending the changes to the database is called a **flush**. JPA also flushes before it runs a query that the changes could affect.

The two methods of this service have the same code, and only the first one runs in a transaction. The member with the id 1 is called Jo at the start:

```java Member.java
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;

@Entity
public class Member {
    @Id
    @GeneratedValue
    private Long id;

    private String name;

    protected Member() {}

    public Member(String name) {
        this.name = name;
    }

    public void setName(String name) {
        this.name = name;
    }
}
```

```java MemberRepository.java
import org.springframework.data.jpa.repository.JpaRepository;

public interface MemberRepository extends JpaRepository<Member, Long> {}
```

```java MemberService.java
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class MemberService {
    private final MemberRepository members;

    public MemberService(MemberRepository members) {
        this.members = members;
    }

    @Transactional
    public void rename(long id, String name) {
        members.findById(id).orElseThrow().setName(name);
    }

    public void renameWithoutTransaction(long id, String name) {
        members.findById(id).orElseThrow().setName(name);
    }
}
```

```java hidden
import callers.Calls;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.jdbc.core.simple.JdbcClient;

@SpringBootApplication
class ProfileApp {
    static void main(String[] args) {
        try (var app = SpringApplication.run(ProfileApp.class, args)) {
            var db = app.getBean(JdbcClient.class);
            app.getBean(MemberRepository.class).save(new Member("Jo"));

            var service = app.getBean(MemberService.class);
            Calls.show("service.rename(1, \"Joanna\")", () -> service.rename(1, "Joanna"));
            Calls.query(db, "select name from member");
            Calls.show("service.renameWithoutTransaction(1, \"Joseph\")",
                () -> service.renameWithoutTransaction(1, "Joseph"));
            Calls.query(db, "select name from member");
        }
    }
}
```

```output
Call: service.rename(1, "Joanna")
Query: select name from member
  Row: Joanna
Call: service.renameWithoutTransaction(1, "Joseph")
Query: select name from member
  Row: Joanna
```

`rename` was saved, although nobody called `save`. The other change was lost. Without `@Transactional`, `findById` runs in a short transaction of its own, so by the time `setName` was called, that was over and JPA no longer kept track of the object.

Whether a change is saved therefore depends on the state of the entity:

| State        | Meaning                                             | Are changes saved?       |
| ------------ | --------------------------------------------------- | ------------------------ |
| New          | You created it, and it has no row yet               | No, until you `save` it  |
| **Managed**  | It's in the persistence context                     | Yes, by dirty checking   |
| **Detached** | It has a row, and its persistence context is closed | No, unless you `save` it |
| Removed      | It's managed, and will be deleted at the next flush | The row is deleted       |

When you `save` a detached entity, JPA copies its values into a managed one and returns that. Continue with the object that `save` returns, because the one that you passed in is still detached.

## Lazy loading

An entity can refer to others, such as an order to its lines. With **lazy loading**, JPA fetches those only when you first use them, so you don't load data that nobody needs. This works only while the persistence context is open. After that, the same line of code throws a `LazyInitializationException`.

In a web application, you may not see that exception at first. Spring Boot has a setting called `open-in-view`, which is on by default and keeps the persistence context open until the response has been written. The line then works, and sends its query from wherever it happens to be, such as the conversion to JSON. The lesson on [connection pools](/lessons/spring-connection-pools) explains why you should turn the setting off.

Lazy loading is also the reason why a loop can send one query for every item. [The N+1 query problem](/lessons/spring-fetching) shows how that happens, and how to load everything at once.

## Habits that prevent problems

- **Read the SQL while you develop.** `spring.jpa.show-sql=true` prints it, so that you notice a query you didn't expect.
- **Return a record from your API, and never the entity.** Otherwise every new column appears in your JSON, and a caller may be able to change columns that you didn't mean to expose.
- **Load one page at a time.** `findAll(PageRequest.of(0, 20))` works on every `JpaRepository`. A list without a limit is fast with 50 rows, and gets slower with every row you add.
- **Let a tool such as Flyway change the tables in production,** using scripts that you can review. Letting JPA create them is fine for tests, and for examples like these.

## Explain it

Answer out loud before you open the points: **you load an entity inside a transaction, change a field and never call `save`. What happens?**

<details>
<summary>What a good answer covers</summary>

- The change is saved, because the entity is managed, which means that it's in the persistence context.
- JPA remembers what the entity looked like when it was loaded, and compares before the transaction commits. That's dirty checking.
- It sends an `update` for the entities that changed. Sending the changes is called a flush.
- After the transaction, the entity is detached, and changes to it aren't saved unless you call `save`.
- `save` returns a managed entity, so continue with what it returns.

</details>
