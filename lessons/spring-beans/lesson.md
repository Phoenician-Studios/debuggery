Most classes need other objects to do their work. A trip planner needs something that knows the weather. The objects a class needs are its dependencies.

> **Dependency injection** means an object receives the objects it depends on from outside, usually through its constructor, instead of creating them or looking them up itself.

It's a way of writing classes, and it works without a framework. This is plain Java:

```java
class PlainPlanner {
    static void main(String[] args) {
        var planner = new TripPlanner(new LiveWeather());
        IO.println(planner.plan("Lisbon"));

        var inTheRain = new TripPlanner(city -> "rain");
        IO.println(inTheRain.plan("Lisbon"));
    }
}

interface WeatherService {
    String forecast(String city);
}

class LiveWeather implements WeatherService {
    public String forecast(String city) {
        return "sun"; // a real one would call a weather API
    }
}

class TripPlanner {
    private final WeatherService weather;

    TripPlanner(WeatherService weather) {
        this.weather = weather;
    }

    String plan(String city) {
        return weather.forecast(city).equals("rain") ? "Pack an umbrella" : "Pack sunscreen";
    }
}
```

```output
Pack sunscreen
Pack an umbrella
```

`TripPlanner` knows the interface and nothing about who implements it. If it called `new LiveWeather()` itself, it would be tied to that one class: a test would call the real weather API, and changing the provider would mean editing the planner. How much one class depends on the details of another is called coupling. Dependency injection keeps it loose.

## Who does the wiring

In that example, `main` creates the objects and connects them. In a Spring application, Spring does it. Handing that job to a framework is called inversion of control: the framework decides when your objects are created and when your code is called. Dependency injection is one form of it.

The part of Spring that does this is a container called the application context (`ApplicationContext`). An object it creates and manages is called a bean. When the application starts, the container:

1. looks for classes marked as components, in the package of the main class and the packages below it. This is component scanning.
2. works out which beans each constructor needs, and creates those first.
3. calls the constructor and passes them in.

```java
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.stereotype.Service;

@SpringBootApplication
class PlannerApp {
    static void main(String[] args) {
        try (var app = SpringApplication.run(PlannerApp.class, args)) {
            IO.println(app.getBean(TripPlanner.class).plan("Lisbon"));
        }
    }
}

@Service
class WeatherService {
    String forecast(String city) {
        return "sunny in " + city;
    }
}

@Service
class TripPlanner {
    private final WeatherService weather;

    TripPlanner(WeatherService weather) {
        this.weather = weather;
    }

    String plan(String city) {
        return "Pack light, it's " + weather.forecast(city);
    }
}
```

```output
Pack light, it's sunny in Lisbon
```

Nobody calls `new TripPlanner(...)` here. The container sees one constructor that takes a `WeatherService`, and passes in the bean of that type.

`@Component` is the general annotation. `@Service`, `@Repository` and `@RestController` build on it and also say what the class is for. You can't annotate a class from a library, so for one of those you write a method marked `@Bean` in a `@Configuration` class, and the object it returns becomes the bean.

## Constructor or field injection

There are two common ways to receive a dependency. With constructor injection it's a parameter, as above. With field injection you put `@Autowired` on a field, and Spring sets it after creating the object. Prefer the constructor:

- The field can be `final`, and the object is never without what it needs.
- A test can create it with `new TripPlanner(fakeWeather)`, without starting Spring.
- The dependencies are easy to see. A constructor with nine parameters is a sign that the class does too much.

A class with a single constructor doesn't need `@Autowired` at all.

## Two beans of the same type

Spring chooses a bean by its type. If two beans fit, you have to say which one you want. `@Primary` on a class makes it the default, and `@Qualifier` on a parameter asks for one bean by name. The name is the class name with a small first letter, unless you give it another.

```java
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;

@SpringBootApplication
class AlertsApp {
    static void main(String[] args) {
        try (var app = SpringApplication.run(AlertsApp.class, args)) {
            var alerts = app.getBean(Alerts.class);
            alerts.send("Gate changed");
            alerts.sendUrgent("Last call");
        }
    }
}

interface Channel {
    void send(String text);
}

@Primary
@Component
class Email implements Channel {
    public void send(String text) {
        IO.println("email: " + text);
    }
}

@Component
class Sms implements Channel {
    public void send(String text) {
        IO.println("sms: " + text);
    }
}

@Service
class Alerts {
    private final Channel usual;
    private final Channel urgent;

    Alerts(Channel usual, @Qualifier("sms") Channel urgent) {
        this.usual = usual;
        this.urgent = urgent;
    }

    void send(String text) {
        usual.send(text);
    }

    void sendUrgent(String text) {
        urgent.send(text);
    }
}
```

```output
email: Gate changed
sms: Last call
```

Without either annotation, Spring tries the parameter's name: `Channel sms` would get the bean called `sms`. If that doesn't match either, the application doesn't start, and the error lists the beans it found. To get every implementation, ask for a `List<Channel>`.

## Singleton scope

A bean's scope decides how many objects the container creates and how long they live. The default is singleton: one object for each bean in the application context, shared by everything that asks for it. Other scopes exist, such as prototype, which creates a new object each time one is asked for.

A web application handles many requests at once, on different threads, and they all use the same singleton. So a field that holds something about one request is shared by all of them.

```java
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.stereotype.Service;

@SpringBootApplication
class GreeterApp {
    static void main(String[] args) {
        try (var app = SpringApplication.run(GreeterApp.class, args)) {
            var forOneRequest = app.getBean(Greeter.class);
            var forAnother = app.getBean(Greeter.class);
            forOneRequest.name = "Ines";
            forAnother.name = "Tom";
            IO.println(forOneRequest.greet());
        }
    }
}

@Service
class Greeter {
    String name;

    String greet() {
        return "Hello, " + name;
    }
}
```

```output
Hello, Tom
```

Ines gets Tom's greeting. Spring doesn't make a singleton safe to use from several threads. You do, by keeping it stateless: pass the name as a parameter, and use fields only for dependencies and for settings that never change.

## What it costs

- **The wiring is harder to follow.** A constructor that takes an interface doesn't tell you which class arrives. You have to look for the implementations and their annotations.
- **Mistakes show up later.** The compiler catches a missing argument to `new`. A missing bean is only found when the application starts, which is one reason to have a test that starts it.
- **Not every object should be a bean.** Services, repositories and clients are good candidates. Create data, such as an order or a date range, with `new`.
- **You don't need an interface for every class.** Injecting a class directly is still dependency injection. Add the interface when there's a second implementation, or when you want to keep a detail such as a payment provider out of the class that uses it.

## Explain it

Answer out loud before you open the points: **what is dependency injection, and why would you use it?**

<details>
<summary>What a good answer covers</summary>

- An object receives its dependencies from outside instead of creating them.
- That loosens the coupling: you can change an implementation, or use a fake in a test, without editing the class.
- It's a form of inversion of control, and it doesn't need a framework. In Spring, the application context creates the beans and passes them in.
- Constructor injection is the usual choice, because the object is complete once it's created.
- A cost, such as wiring that's harder to follow or mistakes that only show up at startup.

</details>
