> A **transaction** is a group of database changes that succeed or fail together: either all of them are saved, or none are.

If you move points from one player to another, taking them and giving them has to be one step. When something fails halfway, the changes made so far are undone, which is called a rollback.

In Spring you put `@Transactional` on the method that does the whole job. If an unchecked exception leaves the method, the database goes back to how it was.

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

In the second call, Ana's 4 points had already been taken when the error came. She still has 6, because the whole call was undone.

## Checked exceptions don't roll back

This rule catches almost everyone. When a checked exception leaves the method, Spring commits what was done so far. You have to ask for the other behavior.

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

An exception you catch inside the method and don't throw again never reaches Spring, so that commits as well.

## Where to draw the line

- Put `@Transactional` on service methods, around one complete job. A controller is too wide, and a single repository call is too narrow.
- Don't call another company's API inside one. The transaction holds a database connection and its locks while you wait, and no rollback can take back an email or a payment.
- Use `@Transactional(readOnly = true)` for methods that only read. JPA then skips looking for changes to save.
- A transaction doesn't stop two people from changing the same row one after the other, each from an old copy. Add a `@Version` field to the entity, and the second save fails instead of quietly winning.
