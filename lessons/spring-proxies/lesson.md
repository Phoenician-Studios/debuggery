> A **proxy** is an object that takes the place of another object and has the same methods, so that it can do extra work before or after it passes a call on. Spring uses proxies for annotations such as `@Transactional` and `@Cacheable`.

An annotation does nothing by itself. When you put `@Transactional` on a method, Spring doesn't change your class. It creates a proxy for it, and injects the proxy wherever your bean is needed. The proxy starts the transaction and then calls your method. `@Async` and `@PreAuthorize` work this way too.

This matters because the extra work happens only when a call goes through the proxy. There are several ways to miss it, and most of them give no warning. The annotation is there, the code runs, and there's no transaction.

## How Spring creates a proxy

Adding behavior around methods from the outside is called **aspect-oriented programming** (AOP), and the behavior that's added, such as starting a transaction, is called **advice**. Spring can create the proxy in two ways:

- A **CGLIB proxy** is a subclass of your class, generated while the application runs. It overrides your methods. Spring Boot uses this kind by default.
- A **JDK dynamic proxy** implements the same interfaces as your class, but isn't a subclass of it. You can inject it only by an interface.

## A call that misses the proxy

Drawing a map is slow, so the service in this example keeps each finished map in a cache. `@Cacheable` stores what a method returned, and returns the stored value the next time somebody calls it with the same argument. Another class asks for Rome twice, and then `drawTwice` lets the service draw Oslo twice itself:

```java MapService.java
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

@Service
public class MapService {
    @Cacheable("maps")
    public String draw(String city) {
        IO.println("drawing " + city + "..."); // stands in for the slow work
        return "map of " + city;
    }

    public void drawTwice(String city) {
        draw(city);
        draw(city);
    }
}
```

```java hidden
import callers.Calls;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.cache.concurrent.ConcurrentMapCacheManager;
import org.springframework.context.annotation.Bean;

@EnableCaching
@SpringBootApplication
class MapsApp {
    static void main(String[] args) {
        try (var app = SpringApplication.run(MapsApp.class, args)) {
            var maps = app.getBean(MapService.class);
            Calls.show("maps.getClass().getSimpleName()", () -> maps.getClass().getSimpleName());
            Calls.show("maps.draw(\"Rome\")", () -> maps.draw("Rome"));
            Calls.show("maps.draw(\"Rome\")", () -> maps.draw("Rome"));
            Calls.show("maps.drawTwice(\"Oslo\")", () -> maps.drawTwice("Oslo"));
        }
    }

    @Bean
    CacheManager cacheManager() {
        return new ConcurrentMapCacheManager();
    }
}
```

```output
Call: maps.getClass().getSimpleName()
  Returned: MapService$$SpringCGLIB$$0
Call: maps.draw("Rome")
  Printed: drawing Rome...
  Returned: map of Rome
Call: maps.draw("Rome")
  Returned: map of Rome
Call: maps.drawTwice("Oslo")
  Printed: drawing Oslo...
  Printed: drawing Oslo...
```

The first result shows that the bean isn't a plain `MapService`, because Spring injects the proxy. Rome was drawn once, and the second call got the map from the cache. Oslo was drawn twice. Inside `drawTwice`, `draw(city)` means `this.draw(city)`, and `this` is the real object, so the call never reaches the proxy. This is called **self-invocation**, and it's the usual reason why one of these annotations has no effect.

The best fix is usually to move the annotated method to another bean and inject that. The call then goes from one bean to another, through the proxy, and the two methods often had different jobs anyway. When only part of a method needs a transaction, `TransactionTemplate` lets you start one in code instead. You'll also see classes that inject themselves. That works, but it's harder to understand.

## Other calls that miss it

- **Private methods.** The proxy can't override them, so the annotation is ignored.
- **Final methods and classes.** A CGLIB proxy is a subclass, and a subclass can't override what's final. With a final class, the application doesn't start. A final method runs on the proxy object itself, whose fields are all null, so it usually ends in a `NullPointerException`.
- **Objects that you create with `new`.** Spring never saw them, so they have no proxy.
- **`@PostConstruct` methods.** They run on the real object, before the proxy exists.

## Find out whether the proxy was used

Set a breakpoint in the method and look at the call stack. If `TransactionInterceptor` or `CacheInterceptor` appears among the calls that led to your method, the proxy was used. If your method was called directly by your own class, it wasn't.

A test that checks the effect is better, because it keeps working when somebody changes the code later. For the cache, call the method twice and expect the work to be done once.

## Explain it

Answer out loud before you open the points: **you put `@Transactional` on a method and no transaction starts. Why might that be?**

<details>
<summary>What a good answer covers</summary>

- Spring starts the transaction in a proxy, so only calls that go through the proxy get one.
- The method was called from another method of the same object. That's self-invocation, and it goes to `this`.
- The method is private or final, so the proxy can't override it.
- The object was created with `new`, so Spring never wrapped it.
- The usual fix is to move the method to another bean.

</details>
