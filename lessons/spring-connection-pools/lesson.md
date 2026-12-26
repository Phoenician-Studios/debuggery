> A **connection pool** is a set of open database connections that an application keeps and lends to the code that needs one, because opening a new connection for every request is slow.

Spring Boot uses a pool called HikariCP, which holds 10 connections by default. A transaction borrows one and returns it at the end. If all of them are in use, the next request waits.

When requests queue for a connection, it's called **pool exhaustion**, and it's often misread as a problem with the database. Requests time out all over the application, but the database is nearly idle and none of its queries is slow. The cause is usually code that holds a connection without using it.

## Estimate how many are in use

Multiply the number of requests per second by the time that each one holds a connection. At 50 requests per second that hold one for 0.1 seconds, 5 are in use on average. If they hold it for 2 seconds, it's 100, and a pool of 10 can't keep up. This relationship is called **Little's law**. It explains why the pool can run out without any extra traffic: it's enough that something becomes slower.

## Don't hold a connection while you wait

A shop asks a courier company when a parcel will arrive, and also needs its own database. `CourierClient`, which isn't shown here, sends the request to the courier. In `askInside`, that call is part of the transaction. In `askOutside`, it comes first, and only the update needs a transaction. The result shows how many connections the application holds during each call:

```java ParcelService.java
import java.time.LocalDate;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

@Service
public class ParcelService {
    private final JdbcClient db;
    private final CourierClient courier;
    private final TransactionTemplate transaction;

    public ParcelService(JdbcClient db, CourierClient courier, TransactionTemplate transaction) {
        this.db = db;
        this.courier = courier;
        this.transaction = transaction;
    }

    @Transactional
    public void askInside(long id) {
        LocalDate arrival = courier.findArrival(id);
        save(id, arrival);
    }

    public void askOutside(long id) {
        LocalDate arrival = courier.findArrival(id);
        transaction.executeWithoutResult(_ -> save(id, arrival));
    }

    private void save(long id, LocalDate arrival) {
        db.sql("update parcel set arrival = ? where id = ?").params(arrival, id).update();
    }
}
```

```java hidden
import callers.Calls;
import com.zaxxer.hikari.HikariDataSource;
import java.time.LocalDate;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

@SpringBootApplication
class ParcelApp {
    static void main(String[] args) {
        try (var app = SpringApplication.run(ParcelApp.class, args)) {
            var db = app.getBean(JdbcClient.class);
            db.sql("create table parcel (id int, arrival date)").update();
            db.sql("insert into parcel values (1, null)").update();

            var parcels = app.getBean(ParcelService.class);
            Calls.show("parcels.askInside(1)", () -> parcels.askInside(1));
            Calls.show("parcels.askOutside(1)", () -> parcels.askOutside(1));
        }
    }
}

@Component
class CourierClient {
    private final HikariDataSource pool;

    CourierClient(HikariDataSource pool) {
        this.pool = pool;
    }

    LocalDate findArrival(long parcelId) {
        int held = pool.getHikariPoolMXBean().getActiveConnections();
        IO.println("connections held during the call: " + held);
        return LocalDate.of(2027, 3, 8);
    }
}
```

```output
Call: parcels.askInside(1)
  Printed: connections held during the call: 1
Call: parcels.askOutside(1)
  Printed: connections held during the call: 0
```

If the courier takes two seconds to respond, ten people who use `askInside` at the same moment hold all ten connections. Everyone else has to wait, even for a page that has nothing to do with parcels. With `askOutside`, nobody holds a connection during the slow part.

So make the slow call first, then start the transaction, and keep only database work inside it.

One setting causes the same problem. `spring.jpa.open-in-view` is on by default, and lets a web request keep its connection until the response has been written. Set it to `false`.

## When one request needs two connections

Some code borrows a second connection while it still holds the first, for example with `REQUIRES_NEW`. If ten such requests arrive together, each one holds a connection and waits for another, and none of them gives up its first. That's a deadlock. The database can't detect it, because the waiting happens in your application. This service records every request to delete a document, in a transaction of its own, so that the record stays even if the deletion fails. With a pool of one, a single request is enough to run out of connections:

```java DocumentService.java
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DocumentService {
    private final JdbcClient db;
    private final AuditService audit;

    public DocumentService(JdbcClient db, AuditService audit) {
        this.db = db;
        this.audit = audit;
    }

    @Transactional
    public void delete(long id) {
        audit.record("request to delete document " + id);
        db.sql("delete from document where id = ?").param(id).update();
    }
}
```

```java AuditService.java
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuditService {
    private final JdbcClient db;

    public AuditService(JdbcClient db) {
        this.db = db;
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void record(String event) {
        db.sql("insert into audit values (?)").param(event).update();
    }
}
```

```java hidden
import callers.Calls;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.jdbc.core.simple.JdbcClient;

@SpringBootApplication
class DocumentsApp {
    static void main(String[] args) {
        var builder = new SpringApplicationBuilder(DocumentsApp.class).properties(
            "spring.datasource.hikari.maximum-pool-size=1",
            "spring.datasource.hikari.connection-timeout=250");
        try (var app = builder.run(args)) {
            var db = app.getBean(JdbcClient.class);
            db.sql("create table document (id int)").update();
            db.sql("create table audit (event varchar(40))").update();

            var documents = app.getBean(DocumentService.class);
            Calls.show("documents.delete(1)", () -> documents.delete(1));
        }
    }
}
```

```output
Call: documents.delete(1)
  Threw: CannotCreateTransactionException: Could not open JPA EntityManager for transaction
```

`delete` held the only connection, so `record` could never get one. (The message mentions JPA because the project includes it, and its transaction manager then opens every transaction.) The exception arrived after a quarter of a second, because the example sets that limit. The default is 30 seconds, so in a real application this looks like a frozen server for a while, before the first error appears.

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
