> A **transaction** is a group of database changes that succeed or fail as a unit: either all of them are saved, or none of them are.

Many operations consist of several changes that only make sense together. When a game moves points from one player to another, it takes them from the first and gives them to the second. If it fails between the two steps, the points are gone. A transaction prevents that. At the end it saves all of its changes, which is called a **commit**, or it undoes all of them, which is called a **rollback**.

In Spring, one annotation is enough to start a transaction. What people get wrong is when it rolls back, because there are failures after which Spring commits anyway.

The guarantees that a transaction gives are known as **ACID**:

- **Atomicity:** all of its changes happen, or none do.
- **Consistency:** it takes the database from one valid state to another, so constraints hold afterwards.
- **Isolation:** transactions that run at the same time don't see each other's unfinished work. How strictly depends on a setting, the [isolation level](/#/lessons/db-isolation).
- **Durability:** once it's committed, a change survives a crash.

## Make several changes as one

Put `@Transactional` on the method that does the whole job. Spring starts a transaction before the method runs, and commits when it returns. If an unchecked exception or an `Error` leaves the method, Spring rolls back instead.

In this example, Ana gives 4 points to Raj, and then tries to give 4 more to a player who doesn't exist:

```java
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@SpringBootApplication
class PointsApp {
    static void main(String[] args) {
        try (var app = SpringApplication.run(PointsApp.class, args)) {
            var db = app.getBean(JdbcClient.class);
            db.sql("create table player (name varchar(20) primary key, points int)").update();
            db.sql("insert into player values ('ana', 10), ('raj', 0)").update();

            var points = app.getBean(PointsService.class);
            points.give("ana", "raj", 4);
            try {
                points.give("ana", "nobody", 4);
            } catch (IllegalArgumentException e) {
                IO.println(e.getMessage());
            }
            IO.println(db.sql("select * from player order by name").query().listOfRows());
        }
    }
}

@Service
class PointsService {
    private final JdbcClient db;

    PointsService(JdbcClient db) {
        this.db = db;
    }

    @Transactional
    public void give(String from, String to, int amount) {
        change(from, -amount);
        change(to, amount);
    }

    private void change(String name, int amount) {
        int rows = db.sql("update player set points = points + ? where name = ?")
            .params(amount, name)
            .update();
        if (rows == 0) throw new IllegalArgumentException("There's no player called " + name);
    }
}
```

```output
There's no player called nobody
[{NAME=ana, POINTS=6}, {NAME=raj, POINTS=4}]
```

In the second call, Ana's points had already been taken when the exception was thrown. She still has 6, because the rollback undid that step too.

Spring does this work in a [proxy](/#/lessons/spring-proxies), an object that it puts in front of yours. A call from another method of the same class doesn't go through the proxy, so it doesn't start a transaction.

## Checked exceptions don't roll back

If a checked exception leaves the method, Spring commits what was done so far. When you want a rollback, you have to ask for it with `rollbackFor`. The two methods in this example do the same work, and only the second one asks:

```java
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.io.IOException;

@SpringBootApplication
class NotesApp {
    static void main(String[] args) {
        try (var app = SpringApplication.run(NotesApp.class, args)) {
            var db = app.getBean(JdbcClient.class);
            db.sql("create table note (text varchar(40))").update();

            var notes = app.getBean(NoteService.class);
            try {
                notes.addThenFail("kept by accident");
            } catch (IOException e) {
                IO.println(e.getMessage());
            }
            try {
                notes.addThenFailProperly("gone, as intended");
            } catch (IOException e) {
                IO.println(e.getMessage());
            }
            IO.println(db.sql("select text from note").query(String.class).list());
        }
    }
}

@Service
class NoteService {
    private final JdbcClient db;

    NoteService(JdbcClient db) {
        this.db = db;
    }

    @Transactional
    public void addThenFail(String text) throws IOException {
        db.sql("insert into note values (?)").param(text).update();
        throw new IOException("disk full");
    }

    @Transactional(rollbackFor = Exception.class)
    public void addThenFailProperly(String text) throws IOException {
        db.sql("insert into note values (?)").param(text).update();
        throw new IOException("disk full again");
    }
}
```

```output
disk full
disk full again
[kept by accident]
```

The first note was saved, even though the method failed. The same thing happens when you catch an exception inside the method and don't throw it again. Spring never sees it, so it commits.

## Choose where a transaction begins and ends

- **Put `@Transactional` on service methods, around one complete job.** A controller method also does work that has nothing to do with the database, and a single repository call is too small to keep related changes together.
- **Don't call another company's API inside a transaction.** It holds a database connection and its locks while you wait for the answer, and a rollback can't take back an email or a payment.
- **Use `@Transactional(readOnly = true)` for methods that only read.** JPA then doesn't have to look for changes to save.
- **Add a `@Version` field when two people can edit the same row.** A transaction doesn't stop them from saving one after the other, each from an old copy. With the version, the second save fails instead of overwriting the first. This is called **optimistic locking**.

## Explain it

Answer out loud before you open the points: **what does `@Transactional` do, and when doesn't it roll back?**

<details>
<summary>What a good answer covers</summary>

- Spring starts a transaction before the method and commits after it, so the changes inside succeed or fail together.
- It rolls back when a `RuntimeException` or an `Error` leaves the method.
- After a checked exception it commits, unless you set `rollbackFor`. It also commits when you catch an exception and don't throw it again.
- It works through a proxy, so a call from inside the same class doesn't start a transaction.

</details>
