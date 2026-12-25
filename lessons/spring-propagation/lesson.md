> **Propagation** is the setting that determines what happens when a method marked `@Transactional` is called while a transaction is already running. It can join that transaction, start its own, or refuse to run.

Services call other services, so one method with `@Transactional` often calls another. By default, the second method joins the transaction of the first, and everything succeeds or fails together. That's usually what you want.

The surprise comes when the second method fails and you've handled the exception. The whole transaction can still be lost, including the work of the method that continued normally.

## Methods that share a transaction

The default setting is `REQUIRED`: the method joins the running transaction, or starts one if there isn't any. Spring's documentation distinguishes two things here. The **physical transaction** is the one in the database. Each `@Transactional` method also has a **logical transaction** of its own, and with `REQUIRED`, all of them share one physical transaction.

A school saves each new student and sends a welcome letter. The student should be saved even if the letter can't be printed, so `add` catches the exception:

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
            IO.println("the welcome letter failed");
        }
    }
}

@Service
class Welcome {
    @Transactional
    public void send(String name) {
        throw new IllegalStateException("the printer is offline");
    }
}
```

```output
the welcome letter failed
Transaction silently rolled back because it has been marked as rollback-only
0
```

Noor wasn't saved. `send` had joined the transaction, and when it failed, it marked the shared transaction as **rollback-only**, which means that it can't be committed any more. Catching the exception doesn't remove that mark. `add` returned normally, so Spring tried to commit, had to roll back instead, and threw an `UnexpectedRollbackException` to tell the caller that nothing was saved.

`send` doesn't use the database, so it doesn't need a transaction. Without the annotation, Noor is saved.

## A transaction of its own

`REQUIRES_NEW` suspends the current transaction and starts a separate physical one, which commits or rolls back by itself. Use it for something that has to be kept even if the rest is undone. The vault in this example records every attempt to open it, and the record has to stay when the code is wrong:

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

The opening was rolled back, and the attempt was saved. That independence can cause problems of its own:

- **The thread needs two connections,** because the suspended transaction keeps its own. Under load, that can use up the [connection pool](/#/lessons/spring-connection-pools).
- **The new transaction can't see the first one's changes,** because they haven't been committed.
- **The two can block each other.** If both change the same row, the new transaction waits for a lock that the first can't release until the new one is done.

## Wait for the commit before you tell anyone

Don't send an email or a message to a queue in the middle of a transaction. If the commit fails, you've announced something that never happened. Publish an event instead, and handle it in a method marked `@TransactionalEventListener`. By default, that runs only after a successful commit.

If the server stops between the commit and the email, the email is lost. When that isn't acceptable, save the message to a table in the same transaction, and let a separate job send what's in the table. This is called the [outbox pattern](/#/lessons/system-two-systems).

## All the settings

| Setting         | A transaction is running         | None is running     |
| --------------- | -------------------------------- | ------------------- |
| `REQUIRED`      | Joins it                         | Starts one          |
| `REQUIRES_NEW`  | Suspends it and starts another   | Starts one          |
| `NESTED`        | Sets a savepoint in it           | Starts one          |
| `MANDATORY`     | Joins it                         | Throws an exception |
| `SUPPORTS`      | Joins it                         | Runs without one    |
| `NOT_SUPPORTED` | Suspends it and runs without one | Runs without one    |
| `NEVER`         | Throws an exception              | Runs without one    |

A **savepoint** is a point inside a transaction that you can roll back to without undoing what came before it. Most code needs only the first two settings. `MANDATORY` is useful for a method that must never run on its own, because it fails immediately if the caller forgot the transaction.

## Explain it

Answer out loud before you open the points: **what's the difference between `REQUIRED` and `REQUIRES_NEW`?**

<details>
<summary>What a good answer covers</summary>

- `REQUIRED` joins the running transaction or starts one, so everything commits or rolls back together.
- `REQUIRES_NEW` always starts its own, and suspends the running one until it's done.
- With `REQUIRED`, a failure in the inner method rolls back the outer one too, even if the exception is caught.
- `REQUIRES_NEW` needs a second connection while the first is held, which can exhaust the pool.
- Use `REQUIRES_NEW` for something that has to stay when the rest fails, such as an audit record.

</details>
