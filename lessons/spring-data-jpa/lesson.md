> **JPA** is the Java standard for mapping objects to database tables. **Spring Data JPA** builds on it and writes the code for common queries, based on an interface you declare.

An entity is a class whose objects are rows in a table. A repository is the interface you declare, and Spring creates the class behind it. The SQL itself comes from Hibernate, the JPA implementation that Spring Boot uses.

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

Spring reads `findByWaterEveryDaysLessThanOrderByName` and builds the query from it. It checks the name at startup, so a typo stops the application from starting. When a name gets too long to read, write the query yourself with `@Query`. The language is called JPQL. It looks like SQL, but it names classes and fields instead of tables and columns.

JPA needs the empty constructor to build objects from rows, and it sets the fields afterwards. That's why an entity can't be a record: a record is final, its fields can't be reassigned, and it has no empty constructor unless you write one.

## The persistence context

The **persistence context** is the set of entities that JPA is keeping track of, usually for one transaction. It does two things. It makes sure that each row has one object: load the same id twice in a transaction and you get the same object, without a second query. And it remembers what each entity looked like when it was loaded.

Before the transaction commits, JPA compares every entity with that first state and sends an `update` for the ones that changed. The comparison is called **dirty checking**, and sending the changes to the database is called a **flush**. JPA also flushes before a query that the changes could affect.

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

The first change was saved without a call to `save`. The second wasn't, because by then the transaction was over and JPA no longer kept track of the object.

What JPA does with an entity depends on its state:

| State        | What it means                                            | Are changes saved?       |
| ------------ | -------------------------------------------------------- | ------------------------ |
| New          | You created it, and it has no row yet                    | No, until you `save` it  |
| **Managed**  | It's in the persistence context                          | Yes, by dirty checking   |
| **Detached** | It has a row, and its persistence context is closed      | No, unless you `save` it |
| Removed      | It's managed, and marked to be deleted at the next flush | The row is deleted       |

`save` on a detached entity copies its values into a managed one and returns that one. So keep using what `save` returns, not what you passed in.

## Lazy loading

An entity can refer to others, such as an order to its lines. With **lazy loading**, JPA only fetches those when you first use them. That takes an open persistence context, so using them later throws a `LazyInitializationException`. It's also how a loop ends up sending a query for every item. [The N+1 query problem](/#/lessons/spring-fetching) shows that, and how to load everything at once.

## Habits that pay off

- Set `spring.jpa.show-sql=true` while you work, and read what is really sent.
- Return a record from your API, never the entity. Otherwise every new column shows up in your JSON, and anything in the JSON can end up in your columns.
- Ask for one page at a time. `findAll(PageRequest.of(0, 20))` works on every repository. Otherwise a page that's fast with 50 rows gets slower with every new one.
- In production, let a tool such as Flyway change the tables, from scripts you can review. Letting JPA create them is for tests and examples like these.

## Explain it

Answer out loud before you open the points: **you load an entity inside a transaction, change a field and never call `save`. What happens?**

<details>
<summary>What a good answer covers</summary>

- The change is saved. The entity is managed, which means that it's in the persistence context.
- JPA remembers what it looked like when it was loaded, and compares before the transaction commits. That's dirty checking.
- It sends an `update` for the entities that changed. Sending the changes is called a flush.
- After the transaction the entity is detached, and changes to it aren't saved unless you call `save`.
- `save` on a detached entity returns the managed one, so keep using what it returns.

</details>
