> **JPA** is the Java standard for mapping objects to the rows of a database table. **Spring Data JPA** builds on it, and generates the code for common queries from an interface that you declare.

Without JPA, every query needs code that fills in the parameters, reads the columns and builds the objects. JPA does that for you, and it also writes changed objects back to the database.

In return, SQL gets sent at moments that you can't see in the code. Most of the trouble people have with JPA, from a change that's never saved to a page that sends hundreds of queries, comes from not knowing when that happens.

## Entities and repositories

An **entity** is a class whose objects correspond to the rows of a table. A **repository** is an interface that lists the queries you need, and Spring creates the class that implements it. The SQL itself comes from **Hibernate**, the JPA implementation that Spring Boot uses.

An application reminds people to water their plants, and stores how many days each plant can wait. The example saves three plants, and then looks for the ones that need water more often than once a week:

```java
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import org.springframework.data.jpa.repository.*;
import java.util.*;

@SpringBootApplication
class GardenApp {
    static void main(String[] args) {
        try (var app = SpringApplication.run(GardenApp.class, args)) {
            var plants = app.getBean(PlantRepository.class);
            plants.saveAll(List.of(
                new Plant("fern", 3), new Plant("cactus", 21), new Plant("basil", 1)));

            IO.println(plants.count());
            for (var plant : plants.findByWaterEveryDaysLessThanOrderByName(7)) {
                IO.println(plant.name);
            }
            IO.println(plants.averageDays());
            IO.println(plants.findByName("orchid").isPresent());
        }
    }
}

@Entity
class Plant {
    @Id
    @GeneratedValue
    Long id;
    String name;
    int waterEveryDays;

    protected Plant() {}

    Plant(String name, int waterEveryDays) {
        this.name = name;
        this.waterEveryDays = waterEveryDays;
    }
}

interface PlantRepository extends JpaRepository<Plant, Long> {
    Optional<Plant> findByName(String name);

    List<Plant> findByWaterEveryDaysLessThanOrderByName(int days);

    @Query("select avg(p.waterEveryDays) from Plant p")
    double averageDays();
}
```

```output
3
basil
fern
8.333333333333334
false
```

Spring derives the query from the name `findByWaterEveryDaysLessThanOrderByName`. It checks the name at startup, so a typo stops the application from starting instead of failing later. When a name becomes too long to read, write the query yourself with `@Query`. The language is called JPQL. It looks like SQL, but it refers to classes and fields instead of tables and columns.

JPA creates the object with the empty constructor and sets the fields afterwards. That's why an entity can't be a record: a record is final, and its fields can't be reassigned.

## The persistence context

JPA keeps track of the entities that you load. The set of tracked entities is called the **persistence context**, and it normally lasts for one transaction. It has two effects:

- **Each row has one object.** If you load the same id twice in a transaction, you get the same object, without a second query.
- **Changes are saved by themselves.** JPA remembers what each entity looked like when it was loaded. Before the transaction commits, it compares, and sends an `update` for the ones that changed.

That comparison is called **dirty checking**, and sending the changes to the database is called a **flush**. JPA also flushes before it runs a query that the changes could affect.

The next example renames a member twice, once inside a transaction and once after the transaction has ended:

```java
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@SpringBootApplication
class ProfileApp {
    static void main(String[] args) {
        try (var app = SpringApplication.run(ProfileApp.class, args)) {
            var members = app.getBean(MemberRepository.class);
            long id = members.save(new Member("Jo")).id;

            app.getBean(MemberService.class).rename(id, "Joanna");
            IO.println(members.findById(id).orElseThrow().name);

            var outside = members.findById(id).orElseThrow();
            outside.name = "Joseph";
            IO.println(members.findById(id).orElseThrow().name);
        }
    }
}

@Entity
class Member {
    @Id
    @GeneratedValue
    Long id;
    String name;

    protected Member() {}

    Member(String name) {
        this.name = name;
    }
}

interface MemberRepository extends JpaRepository<Member, Long> {}

@Service
class MemberService {
    private final MemberRepository members;

    MemberService(MemberRepository members) {
        this.members = members;
    }

    @Transactional
    void rename(long id, String name) {
        members.findById(id).orElseThrow().name = name;
        // No save. JPA sees the change when the transaction ends.
    }
}
```

```output
Joanna
Joanna
```

The first change was saved, although nobody called `save`. The second one was lost, because the transaction was over and JPA no longer kept track of the object.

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

In a web application, you may not see that exception at first. Spring Boot has a setting called `open-in-view`, which is on by default and keeps the persistence context open until the response has been written. The line then works, and sends its query from wherever it happens to be, such as the conversion to JSON. The lesson on [connection pools](/#/lessons/spring-connection-pools) explains why you should turn the setting off.

Lazy loading is also the reason why a loop can send one query for every item. [The N+1 query problem](/#/lessons/spring-fetching) shows how that happens, and how to load everything at once.

## Habits that prevent problems

- **Read the SQL while you develop.** `spring.jpa.show-sql=true` prints it, so that you notice a query you didn't expect.
- **Return a record from your API, and never the entity.** Otherwise every new column appears in your JSON, and a caller may be able to change columns that you didn't mean to expose.
- **Load one page at a time.** `findAll(PageRequest.of(0, 20))` works on every repository. A list without a limit is fast with 50 rows, and gets slower with every row you add.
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
