> **Propagation** is the setting that determines what happens when a method marked `@Transactional` is called while a transaction is already running. It can join that transaction, start its own, or refuse to run.

Services call other services, so one method with `@Transactional` often calls another. By default, the second method joins the transaction of the first, and everything succeeds or fails together. That's usually what you want.

The surprise comes when the second method fails and you've handled the exception. The whole transaction can still be lost, including the work of the method that continued normally.

## Methods that share a transaction

The default setting is `REQUIRED`: the method joins the running transaction, or starts one if there isn't any. Spring's documentation distinguishes two things here. The **physical transaction** is the one in the database. Each `@Transactional` method also has a **logical transaction** of its own, and with `REQUIRED`, all of them share one physical transaction.

A school saves each new student and sends a welcome letter. The student should be saved even if the letter can't be printed, so `add` catches the exception:

```java SignUpService.java
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SignUpService {
    private static final Logger log = LoggerFactory.getLogger(SignUpService.class);

    private final JdbcClient db;
    private final WelcomeService welcome;

    public SignUpService(JdbcClient db, WelcomeService welcome) {
        this.db = db;
        this.welcome = welcome;
    }

    @Transactional
    public void add(String name) {
        db.sql("insert into student values (?)").param(name).update();
        try {
            welcome.send(name);
        } catch (IllegalStateException e) {
            log.warn("The welcome letter wasn't printed", e);
        }
    }
}
```

```java WelcomeService.java
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class WelcomeService {
    @Transactional
    public void send(String name) {
        // stands in for a printer that doesn't answer
        throw new IllegalStateException("The printer is offline");
    }
}
```

```java hidden
import callers.Calls;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.jdbc.core.simple.JdbcClient;

@SpringBootApplication
class SignUpApp {
    static void main(String[] args) {
        try (var app = SpringApplication.run(SignUpApp.class, args)) {
            var db = app.getBean(JdbcClient.class);
            db.sql("create table student (name varchar(20))").update();

            var signUp = app.getBean(SignUpService.class);
            Calls.show("signUp.add(\"Noor\")", () -> signUp.add("Noor"));
            Calls.query(db, "select name from student");
        }
    }
}
```

```output
Call: signUp.add("Noor")
  Threw: UnexpectedRollbackException: Transaction silently rolled back because it has been marked as rollback-only
Query: select name from student
  No rows
```

Noor wasn't saved. `send` had joined the transaction, and when it failed, it marked the shared transaction as **rollback-only**, which means that it can't be committed any more. Catching the exception doesn't remove that mark. `add` returned normally, so Spring tried to commit, had to roll back instead, and threw an `UnexpectedRollbackException` to tell the caller that nothing was saved.

`send` doesn't use the database, so it doesn't need a transaction. Without the annotation there, Noor is saved.

## A transaction of its own

`REQUIRES_NEW` suspends the current transaction and starts a separate physical one, which commits or rolls back by itself. Use it for something that has to be kept even if the rest is undone. The vault in this example records every attempt to open it, and the record has to stay when the code is wrong. `VaultCode`, which isn't shown here, checks the code:

```java Vault.java
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class Vault {
    private final JdbcClient db;
    private final Attempts attempts;
    private final VaultCode vaultCode;

    public Vault(JdbcClient db, Attempts attempts, VaultCode vaultCode) {
        this.db = db;
        this.attempts = attempts;
        this.vaultCode = vaultCode;
    }

    @Transactional
    public void open(String who, String code) {
        db.sql("insert into opening values (?)").param(who).update();
        attempts.record(who);
        if (!vaultCode.matches(code)) {
            throw new SecurityException("Wrong code");
        }
    }
}
```

```java Attempts.java
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class Attempts {
    private final JdbcClient db;

    public Attempts(JdbcClient db) {
        this.db = db;
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void record(String who) {
        db.sql("insert into attempt values (?)").param(who).update();
    }
}
```

```java hidden
import callers.Calls;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

@SpringBootApplication
class VaultApp {
    static void main(String[] args) {
        try (var app = SpringApplication.run(VaultApp.class, args)) {
            var db = app.getBean(JdbcClient.class);
            db.sql("create table opening (who varchar(20))").update();
            db.sql("create table attempt (who varchar(20))").update();

            var vault = app.getBean(Vault.class);
            Calls.show("vault.open(\"Max\", \"1234\")", () -> vault.open("Max", "1234"));
            Calls.query(db, "select who from opening");
            Calls.query(db, "select who from attempt");
        }
    }
}

@Component
class VaultCode {
    boolean matches(String code) {
        return code.equals("example-only");
    }
}
```

```output
Call: vault.open("Max", "1234")
  Threw: SecurityException: Wrong code
Query: select who from opening
  No rows
Query: select who from attempt
  Row: Max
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

A **savepoint** is a point inside a transaction that you can roll back to without undoing what came before it. `NESTED` works with plain JDBC, but with Spring Data JPA, Spring's transaction manager refuses it by default and throws a `NestedTransactionNotSupportedException`. Most code needs only the first two settings. `MANDATORY` is useful for a method that must never run on its own, because it fails immediately if the caller forgot the transaction.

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
