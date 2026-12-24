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

Spring reads `findByWaterEveryDaysLessThanOrderByName` and builds the query from it. It checks the name at startup, so a typo stops the application from starting. Once a name gets longer than you'd like to say out loud, write the query yourself with `@Query`. That language looks like SQL, but it names classes and fields instead of tables and columns.

JPA needs the empty constructor to build objects from rows. It's also why an entity can't be a record.

## Changes save themselves

Inside a transaction, JPA keeps every entity it gave you in the persistence context, together with what it looked like when it was loaded. When the transaction ends, it compares the two and writes the differences. That's called dirty checking.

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

The first change was saved without anyone calling `save`. The second one wasn't, because it happened outside a transaction, on an object that JPA no longer managed. Such an entity is called detached. Both surprise people, in opposite directions.

## Habits that pay off

- Set `spring.jpa.show-sql=true` while you work, and read what is really sent. It's the fastest way to learn JPA and to notice a slow page early.
- Return a record from your API, never the entity. Otherwise every new column shows up in your JSON, and anything in the JSON can end up in your columns.
- Ask for one page at a time. `findAll(PageRequest.of(0, 20))` works on every repository. A table that has 50 rows today won't stay that way.
- In production, let a tool such as Flyway change the tables, from scripts you can review. Letting JPA create them is for tests and examples like these.
