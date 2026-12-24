> A **proxy** is an object that stands in front of another one and has the same methods, so it can do extra work before or after passing a call on. Spring uses proxies for annotations such as `@Transactional` and `@Cacheable`.

Spring doesn't change your class. It creates a proxy for it, and injects the proxy wherever your bean is asked for. `@Async` and `@PreAuthorize` work this way too.

Adding behavior around methods from the outside is called **aspect-oriented programming** (AOP). The behavior that's added, such as starting a transaction, is called **advice**.

Spring can make a proxy in two ways:

- A **CGLIB proxy** is a subclass of your class, generated while the application runs. It overrides your methods. Spring Boot uses this kind by default.
- A **JDK dynamic proxy** implements the same interfaces as your class and isn't a subclass of it. You can only inject it by an interface.

A call only gets the extra work if it goes through the proxy. When a method calls another one of the same object, it doesn't. That's called self-invocation, and it's the usual reason why one of these annotations seems to do nothing.

The example uses `@Cacheable`. It keeps what a method returned, and the next time somebody asks with the same argument, it returns that without running the method.

```java
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.*;
import org.springframework.cache.concurrent.ConcurrentMapCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.stereotype.Service;

@EnableCaching
@SpringBootApplication
class MapsApp {
    static void main(String[] args) {
        try (var app = SpringApplication.run(MapsApp.class, args)) {
            var maps = app.getBean(MapService.class);
            IO.println("is it a MapService itself? " + (maps.getClass() == MapService.class));

            IO.println("called from outside");
            maps.draw("Rome");
            maps.draw("Rome");

            IO.println("called from inside");
            maps.drawTwice("Oslo");
        }
    }

    @Bean
    CacheManager cacheManager() {
        return new ConcurrentMapCacheManager();
    }
}

@Service
class MapService {
    @Cacheable("maps")
    public String draw(String city) {
        IO.println("  drawing " + city);
        return "map of " + city;
    }

    public void drawTwice(String city) {
        draw(city);
        draw(city);
    }
}
```

```output
is it a MapService itself? false
called from outside
  drawing Rome
called from inside
  drawing Oslo
  drawing Oslo
```

Rome was drawn once, and the second call got it from the cache. Oslo was drawn twice. Inside `drawTwice`, `draw(city)` means `this.draw(city)`, and `this` is the real object, so the call doesn't go through the proxy.

## Getting it right

Move the annotated method to another bean and inject that. The call then goes from one bean to the other, through the proxy. It usually makes the design better as well, because the two methods had different jobs.

You'll also see a class inject itself, or use `TransactionTemplate` to do it in code. The second is a fine choice when only part of a method needs a transaction.

## Other calls that miss it

- **Private methods.** Nobody outside can call them, so the proxy can't either. The annotation is ignored, with no warning.
- **Final methods and classes.** A CGLIB proxy is a subclass, and a subclass can't override what's final. With a final class, the application doesn't start. A final method runs on the proxy object itself, whose fields are all null, so it usually ends in a `NullPointerException`.
- **`new MapService()`.** You made it yourself, so there's no proxy.
- **`@PostConstruct`.** It runs on the real object, before the proxy is there.

## How to tell

Put a breakpoint in the method and look at the stack. If you see `TransactionInterceptor` or `CacheInterceptor` in the frames above yours, the proxy was used. If your own class is directly above, it wasn't. A test that checks the effect is better still: call it twice, and expect the work to be done once.

## Explain it

Answer out loud before you open the points: **you put `@Transactional` on a method and no transaction starts. Why might that be?**

<details>
<summary>What a good answer covers</summary>

- Spring adds the transaction in a proxy, and only calls through the proxy get it.
- The method was called from another method of the same object. That's self-invocation, and it goes to `this`.
- The method is private or final, so the proxy can't override it.
- The object was made with `new`, so Spring never wrapped it.
- The usual fix is to move the method to another bean.

</details>
