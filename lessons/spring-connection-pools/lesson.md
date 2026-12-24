> A **connection pool** is a set of open database connections that an application keeps and reuses, because opening a new one for every request is slow.

Spring Boot uses a pool called HikariCP, which holds 10 connections by default. A transaction borrows one and returns it at the end. If all of them are out, the next request waits.

How many are out at once depends on two things: the number of requests, and how long each one holds its connection. Multiply them. At 50 requests per second that hold one for 0.1 seconds, 5 are out on average. This is called **Little's law**. If they hold it for 2 seconds, it's 100, and a pool of 10 can't keep up. When every connection is out and requests queue for one, that's called **pool exhaustion**.

```java
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import com.zaxxer.hikari.HikariDataSource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.jdbc.core.simple.JdbcClient;

@SpringBootApplication
class ParcelApp {
    static void main(String[] args) {
        try (var app = SpringApplication.run(ParcelApp.class, args)) {
            var parcels = app.getBean(Parcels.class);
            parcels.askInside();
            parcels.askOutside();
        }
    }
}

@Service
class Parcels {
    private final HikariDataSource pool;
    private final JdbcClient db;
    private final TransactionTemplate transaction;

    Parcels(HikariDataSource pool, JdbcClient db, TransactionTemplate transaction) {
        this.pool = pool;
        this.db = db;
        this.transaction = transaction;
    }

    @Transactional
    public void askInside() {
        db.sql("select 1").query().singleValue();
        IO.println("inside, " + askCourier());
    }

    public void askOutside() {
        var answer = askCourier();
        transaction.executeWithoutResult(status -> db.sql("select 1").query().singleValue());
        IO.println("outside, " + answer);
    }

    /** Imagine that this calls another company and takes two seconds. */
    private String askCourier() {
        return "connections held while waiting: "
            + pool.getHikariPoolMXBean().getActiveConnections();
    }
}
```

```output
inside, connections held while waiting: 1
outside, connections held while waiting: 0
```

Say the courier takes two seconds. In the first version, ten people asking at once hold all ten connections, and everyone else in the whole application waits, even for a page that has nothing to do with parcels. The database itself has almost nothing to do. In the second version nobody holds anything during the slow part.

Ask first, then open the transaction, and keep only database work inside.

One setting causes the same problem. `spring.jpa.open-in-view` is on by default, and lets a web request keep its connection until the response has been written. Set it to `false`.

## A request that needs two

Some code borrows a second connection while it holds the first, for example with `REQUIRES_NEW`. With a pool of one, it can never work. The example has a pool of one to show what ten such requests do to a pool of ten: each holds one connection and waits for a second, and none gives up its first. That's a deadlock, and the database can't see it, because the waiting happens in your application.

```java
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.CannotCreateTransactionException;
import org.springframework.transaction.annotation.*;

@SpringBootApplication
class TinyPoolApp {
    static void main(String[] args) {
        var builder = new SpringApplicationBuilder(TinyPoolApp.class).properties(
            "spring.datasource.hikari.maximum-pool-size=1",
            "spring.datasource.hikari.connection-timeout=250");
        try (var app = builder.run(args)) {
            app.getBean(Outer.class).work();
        }
    }
}

@Service
class Outer {
    private final Inner inner;

    Outer(Inner inner) {
        this.inner = inner;
    }

    @Transactional
    public void work() {
        try {
            inner.work();
        } catch (CannotCreateTransactionException e) {
            IO.println("no connection left: the only one is ours");
        }
    }
}

@Service
class Inner {
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void work() {
        IO.println("never gets here");
    }
}
```

```output
no connection left: the only one is ours
```

It gave up after a quarter of a second because the example says so. The default is 30 seconds, which is why these outages look like a frozen server and not like an error.

## How large should it be?

Smaller than most people expect. A database can only run as many queries at once as it has processor cores, plus a few that wait for the disk. HikariCP's documentation suggests starting at twice the number of cores plus the number of disks, and measuring from there. A hundred connections mostly give the database a hundred queries to switch between, and each gets slower. Remember also that ten servers with a pool of 50 make 500 connections, and PostgreSQL allows 100 unless you change it.

So when the pool runs out, look for what holds connections before you make it larger. Try both:

```experiment
connection-pool
```

1. Find out what holds them for long. `spring.datasource.hikari.leak-detection-threshold=5000` logs the stack of any code that keeps one for more than five seconds.
2. Watch the pool: Spring Boot's metrics have `hikaricp.connections.pending`, the number of threads waiting for a connection. It should be zero nearly always.
3. Set `connection-timeout` to two or three seconds, so that requests fail quickly and the server recovers.

Virtual threads make this matter more. Nothing limits the number of requests any more, so the pool is where they all line up.

## Explain it

Answer out loud before you open the points: **requests time out waiting for a connection, and the database is nearly idle. What's going on?**

<details>
<summary>What a good answer covers</summary>

- The pool is exhausted: every connection is out, and new requests wait for one.
- Something holds connections without using them, such as a call to another service inside a transaction.
- The number in use is requests per second times the seconds each one holds it, so a slower dependency is enough to cause this.
- Move slow work out of the transaction, set short timeouts, and turn on leak detection to find the code.
- A larger pool only hides it for a while, and gives the database more to switch between.

</details>
