> A **connection pool** is a set of open database connections that an application keeps and lends to the code that needs one, because opening a new connection for every request is slow.

Spring Boot uses a pool called HikariCP, which holds 10 connections by default. A transaction borrows one and returns it at the end. If all of them are in use, the next request waits.

When requests queue for a connection, it's called **pool exhaustion**, and it's often misread as a problem with the database. Requests time out all over the application, but the database is nearly idle and none of its queries is slow. The cause is usually code that holds a connection without using it.

## Estimate how many are in use

Multiply the number of requests per second by the time that each one holds a connection. At 50 requests per second that hold one for 0.1 seconds, 5 are in use on average. If they hold it for 2 seconds, it's 100, and a pool of 10 can't keep up. This relationship is called **Little's law**. It explains why the pool can run out without any extra traffic: it's enough that something becomes slower.

## Don't hold a connection while you wait

A shop asks a courier company when a parcel will arrive, and also needs its own database. The example does this twice. The first time, the call to the courier is inside a transaction, and the second time, it comes before the transaction starts. Both times, the program prints how many connections it holds during the call:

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

If the courier takes two seconds to answer, ten people who use the first version at the same moment hold all ten connections. Everyone else has to wait, even for a page that has nothing to do with parcels. In the second version, nobody holds a connection during the slow part.

So make the slow call first, then start the transaction, and keep only database work inside it.

One setting causes the same problem. `spring.jpa.open-in-view` is on by default, and lets a web request keep its connection until the response has been written. Set it to `false`.

## When one request needs two connections

Some code borrows a second connection while it still holds the first, for example with `REQUIRES_NEW`. If ten such requests arrive together, each one holds a connection and waits for another, and none of them gives up its first. That's a deadlock. The database can't detect it, because the waiting happens in your application. To show it with a single request, this example uses a pool of one:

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

The example gives up after a quarter of a second, because it sets that limit. The default is 30 seconds, so in a real application this looks like a frozen server for a while, before the first error appears.

## Choose the size of the pool

A good size is smaller than most people expect. A database can run only about as many queries at once as it has processor cores, plus a few that wait for the disk. HikariCP's documentation suggests starting with twice the number of cores plus the number of disks, and measuring from there. With a hundred connections, the database mostly switches between a hundred queries, and each of them gets slower. The connections of all your servers also add up: ten servers with a pool of 50 make 500, and PostgreSQL allows 100 unless you change it.

When the pool runs out, look for the code that holds connections before you make the pool larger. You can compare the two here:

```experiment
connection-pool
```

1. **Find the code that holds them.** `spring.datasource.hikari.leak-detection-threshold=5000` logs the call stack of any code that keeps a connection for more than five seconds.
2. **Watch the queue.** Spring Boot's metrics include `hikaricp.connections.pending`, the number of threads that are waiting for a connection. It should nearly always be zero.
3. **Fail quickly.** Set `connection-timeout` to two or three seconds, so that waiting requests don't pile up and the server can recover.

This matters even more with virtual threads. The number of threads no longer limits how many requests run at once, so all of them can end up waiting for the pool.

## Explain it

Answer out loud before you open the points: **requests time out waiting for a connection, and the database is nearly idle. What's going on?**

<details>
<summary>What a good answer covers</summary>

- The pool is exhausted: every connection is in use, and new requests wait for one.
- Something holds connections without using them, such as a call to another service inside a transaction.
- The number in use is the requests per second times the seconds that each one holds it, so a dependency that becomes slower is enough to cause this.
- Move slow work out of the transaction, set short timeouts, and turn on leak detection to find the code.
- A larger pool only hides the problem for a while, and gives the database more to switch between.

</details>
