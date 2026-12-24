> **Propagation** is the setting that decides what happens when a method marked `@Transactional` is called while a transaction is already running. It can join that one, start its own, or refuse to run.

The default is `REQUIRED`: the method joins the running transaction, or starts one if there isn't any. That's usually what you want, because everything succeeds or fails together.

It has a surprising side. If the inner method fails, the shared transaction is marked as failed. Catching the exception doesn't take that back.

```java
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.UnexpectedRollbackException;
import org.springframework.transaction.annotation.Transactional;

@SpringBootApplication
class SignUpApp {
    static void main(String[] args) {
        try (var app = SpringApplication.run(SignUpApp.class, args)) {
            var db = app.getBean(JdbcClient.class);
            db.sql("create table student (name varchar(20))").update();
            try {
                app.getBean(SignUp.class).add("Noor");
            } catch (UnexpectedRollbackException e) {
                IO.println(e.getMessage());
            }
            IO.println(db.sql("select count(*) from student").query(int.class).single());
        }
    }
}

@Service
class SignUp {
    private final JdbcClient db;
    private final Welcome welcome;

    SignUp(JdbcClient db, Welcome welcome) {
        this.db = db;
        this.welcome = welcome;
    }

    @Transactional
    public void add(String name) {
        db.sql("insert into student values (?)").param(name).update();
        try {
            welcome.send(name);
        } catch (IllegalStateException e) {
            IO.println("no welcome letter, never mind");
        }
    }
}

@Service
class Welcome {
    @Transactional
    public void send(String name) {
        throw new IllegalStateException("printer on fire");
    }
}
```

```output
no welcome letter, never mind
Transaction silently rolled back because it has been marked as rollback-only
0
```

The letter didn't matter, and still Noor isn't on the list. `send` didn't need a transaction at all. Take the annotation away and the example works.

## A transaction of its own

`REQUIRES_NEW` puts the current transaction on hold and starts a separate one. It's right for something that has to be kept even if the rest is undone, such as a record of the attempt.

```java
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;

@SpringBootApplication
class VaultApp {
    static void main(String[] args) {
        try (var app = SpringApplication.run(VaultApp.class, args)) {
            var db = app.getBean(JdbcClient.class);
            db.sql("create table opening (who varchar(20))").update();
            db.sql("create table attempt (who varchar(20))").update();
            try {
                app.getBean(Vault.class).open("Max", "1234");
            } catch (SecurityException e) {
                IO.println(e.getMessage());
            }
            IO.println("openings: " + db.sql("select who from opening").query().listOfRows());
            IO.println("attempts: " + db.sql("select who from attempt").query().listOfRows());
        }
    }
}

@Service
class Vault {
    private final JdbcClient db;
    private final Attempts attempts;

    Vault(JdbcClient db, Attempts attempts) {
        this.db = db;
        this.attempts = attempts;
    }

    @Transactional
    public void open(String who, String code) {
        db.sql("insert into opening values (?)").param(who).update();
        attempts.record(who);
        if (!code.equals("0000")) throw new SecurityException("wrong code");
    }
}

@Service
class Attempts {
    private final JdbcClient db;

    Attempts(JdbcClient db) {
        this.db = db;
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void record(String who) {
        db.sql("insert into attempt values (?)").param(who).update();
    }
}
```

```output
wrong code
openings: []
attempts: [{WHO=Max}]
```

It has a price. The first transaction keeps its database connection while it's on hold, so the thread now needs two. Under load, that can use up the pool. `REQUIRES_NEW` has two more surprises. The new transaction can't see what the first one hasn't committed yet. And if both change the same row, it waits for a lock that will never be released.

## After it's saved

Don't send an email or a message to a queue in the middle of a transaction. If the commit fails, it's gone out about something that never happened. Publish an event instead, and listen with `@TransactionalEventListener`. By default that runs only after a successful commit.

If the server stops right between the commit and the email, the email is lost. When that isn't acceptable, save the message to a table in the same transaction and send it from there.

## The others

`MANDATORY` fails unless there's already a transaction, which is a good way to protect a method that makes no sense alone. `NESTED` lets a part be undone without the rest, where the database driver supports it. You'll rarely need more.
