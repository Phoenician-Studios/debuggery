> **Dependency injection** is a design pattern in which a class receives the objects it depends on from an external source, typically through its constructor, rather than creating or locating them itself.

The objects that a class relies on to do its work are called its dependencies. How a class obtains them can look like a minor detail, but it determines whether you can test that class on its own, and how much code has to change when a dependency is replaced.

The drawback of creating them inside the class is easy to overlook, because the code can work perfectly well in production. It often becomes visible only when you write the first test.

## A test that depends on the weather

`TripPlanner` looks up the forecast for a city and suggests what to pack. The rule takes one line, and the test checks that it recommends an umbrella when it rains.

```java WeatherService.java
public interface WeatherService {
    String forecast(String city);
}
```

```java LiveWeather.java
public class LiveWeather implements WeatherService {
    @Override
    public String forecast(String city) {
        return "sun"; // stands in for a call to a weather API
    }
}
```

```java TripPlanner.java
public class TripPlanner {
    private final WeatherService weather;

    public TripPlanner() {
        this.weather = new LiveWeather();
    }

    public String plan(String city) {
        return weather.forecast(city).equals("rain") ? "Pack an umbrella" : "Pack sunscreen";
    }
}
```

```java TripPlannerTest.java
import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

class TripPlannerTest {
    @Test
    void suggestsAnUmbrellaInTheRain() {
        var planner = new TripPlanner();
        assertEquals("Pack an umbrella", planner.plan("Lisbon"));
    }
}
```

```output
✗ suggestsAnUmbrellaInTheRain()
    expected: <Pack an umbrella> but was: <Pack sunscreen>
```

The rule is correct, and the test still fails, because it happens to be sunny in Lisbon. The planner creates its own `LiveWeather`, so the test has no way to ask for rain. With a real weather API behind it, the result would change from day to day, and an outage would break the test as well.

How much one class relies on the details of another is called **coupling**. `TripPlanner` is tightly coupled to `LiveWeather`, and declaring the field as an interface doesn't change that, because the constructor still decides which class to create. Switching to another weather provider would also mean editing the planner, although its job is only to suggest what to pack.

## Injecting the dependency

The fix is a small change to the constructor. Instead of creating a `WeatherService`, the planner receives one.

```java TripPlanner.java
public class TripPlanner {
    private final WeatherService weather;

    public TripPlanner(WeatherService weather) {
        this.weather = weather;
    }

    public String plan(String city) {
        return weather.forecast(city).equals("rain") ? "Pack an umbrella" : "Pack sunscreen";
    }
}
```

```java TripPlannerTest.java
import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

class TripPlannerTest {
    @Test
    void suggestsAnUmbrellaInTheRain() {
        var planner = new TripPlanner(city -> "rain");
        assertEquals("Pack an umbrella", planner.plan("Lisbon"));
    }

    @Test
    void suggestsSunscreenOtherwise() {
        var planner = new TripPlanner(city -> "sun");
        assertEquals("Pack sunscreen", planner.plan("Lisbon"));
    }
}
```

```java hidden
interface WeatherService {
    String forecast(String city);
}
```

```output
✓ suggestsAnUmbrellaInTheRain()
✓ suggestsSunscreenOtherwise()
```

`WeatherService` has a single method, so the test can implement it with a lambda, and `city -> "rain"` is a forecast that never changes. Neither the planner nor its test mentions `LiveWeather` anymore. The application passes it in with `new TripPlanner(new LiveWeather())`, and changing the provider only affects that line.

Dependency injection is often associated with Spring, but as this example shows, the pattern itself doesn't need a framework.

## What it costs

Dependency injection moves a decision out of the class, and that decision then has to be made somewhere else:

- **Something has to do the wiring.** Part of the application has to create every object in the right order and pass it to the others. That takes a few lines in a small program, and a lot of repetitive code in one with hundreds of services.
- **The code is harder to follow.** A constructor that accepts an interface doesn't tell you which implementation arrives at run time, so you have to find the place where that's decided.
- **It's easy to overuse.** Inject objects that do work you may want to replace, such as services and clients, and create data such as an order or a date range with `new`. You don't need an interface for every class either, because passing in a concrete class is still dependency injection. Add one when there's a second implementation, or to keep a detail such as the payment provider out of the class that uses it.

## How Spring does the wiring

Spring takes over the first of those costs. You mark your classes, and it creates the objects and connects them. Giving that responsibility to a framework is called **inversion of control**, because the framework now decides when your objects are created and when your code is called. Dependency injection is one form of it.

The part of Spring that does this is a container called the **application context** (`ApplicationContext`), and an object that it creates and manages is called a **bean**. When the application starts, the container:

1. looks for classes marked as components, in the package of the main class and the packages below it. This is called **component scanning**.
2. determines which beans each constructor needs, and creates those first.
3. calls the constructor and passes them in.

In a Spring application, the two classes only need an annotation. `WeatherService` stays as it was:

```java LiveWeather.java
import org.springframework.stereotype.Service;

@Service
public class LiveWeather implements WeatherService {
    @Override
    public String forecast(String city) {
        return "sun"; // stands in for a call to a weather API
    }
}
```

```java TripPlanner.java
import org.springframework.stereotype.Service;

@Service
public class TripPlanner {
    private final WeatherService weather;

    public TripPlanner(WeatherService weather) {
        this.weather = weather;
    }

    public String plan(String city) {
        return weather.forecast(city).equals("rain") ? "Pack an umbrella" : "Pack sunscreen";
    }
}
```

```java hidden
import callers.Calls;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
class PlannerApp {
    static void main(String[] args) {
        try (var app = SpringApplication.run(PlannerApp.class, args)) {
            var planner = app.getBean(TripPlanner.class);
            Calls.show("planner.plan(\"Lisbon\")", () -> planner.plan("Lisbon"));
        }
    }
}

interface WeatherService {
    String forecast(String city);
}
```

```output
Call: planner.plan("Lisbon")
  Returned: Pack sunscreen
```

Apart from `@Service`, `TripPlanner` is the same class as before, and its tests still run without Spring. The container sees that its constructor takes a `WeatherService`, finds the one bean that implements it, and passes it in. A controller that needs the planner receives it in the same way.

`@Component` is the general annotation for a bean. `@Service`, `@Repository` and `@RestController` build on it, and also tell the reader what the class is for. You can't annotate a class that comes from a library, so for one of those you write a method marked `@Bean` in a `@Configuration` class, and the object it returns becomes the bean.

This convenience has a price of its own. The compiler reports a missing argument to `new`, but a missing bean is only discovered when the application starts. A [test that starts the whole application](/lessons/spring-testing) finds such a mistake before you deploy.

## Constructor or field injection

So far, every dependency has arrived through the constructor, which is called **constructor injection**. Spring can also set a field directly if you annotate it with `@Autowired`, which is called **field injection**. You'll see it in many codebases because it takes less code, but the constructor is the better default:

- The field can be `final`, and the object never exists without what it needs. With field injection, Spring only sets the field after it has created the object.
- A test can call `new TripPlanner(city -> "rain")`, whereas a private field has to be set by Spring or through reflection.
- The dependencies are visible in one place. A constructor with nine parameters is a clear sign that a class has too many responsibilities, whereas nine annotated fields are easy to overlook.

If a class has a single constructor, it doesn't need `@Autowired` at all.

## When two beans match

Spring chooses a bean by its type, so when two beans fit, it needs more information. `@Primary` on a class makes it the default, and `@Qualifier` on a parameter asks for a specific bean by its name. Unless you give the bean another name, that's the class name with a lowercase first letter.

In this example, an airport sends its passengers most alerts by email, and urgent ones by text message:

```java Channel.java
public interface Channel {
    void send(String text);
}
```

```java Email.java
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Component;

@Primary
@Component
public class Email implements Channel {
    @Override
    public void send(String text) {
        IO.println("email: " + text); // stands in for an email service
    }
}
```

```java Sms.java
import org.springframework.stereotype.Component;

@Component
public class Sms implements Channel {
    @Override
    public void send(String text) {
        IO.println("sms: " + text); // stands in for a phone company's API
    }
}
```

```java Alerts.java
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Service;

@Service
public class Alerts {
    private final Channel usual;
    private final Channel urgent;

    public Alerts(Channel usual, @Qualifier("sms") Channel urgent) {
        this.usual = usual;
        this.urgent = urgent;
    }

    public void send(String text) {
        usual.send(text);
    }

    public void sendUrgent(String text) {
        urgent.send(text);
    }
}
```

```java hidden
import callers.Calls;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
class AlertsApp {
    static void main(String[] args) {
        try (var app = SpringApplication.run(AlertsApp.class, args)) {
            var alerts = app.getBean(Alerts.class);
            Calls.show("alerts.send(\"Gate changed\")", () -> alerts.send("Gate changed"));
            Calls.show("alerts.sendUrgent(\"Last call\")", () -> alerts.sendUrgent("Last call"));
        }
    }
}
```

```output
Call: alerts.send("Gate changed")
  Printed: email: Gate changed
Call: alerts.sendUrgent("Last call")
  Printed: sms: Last call
```

`Alerts` receives the default, `Email`, for its first parameter and asks for `Sms` by name for the second. Without either annotation, Spring falls back to the name of the parameter, so `Channel sms` would receive the bean called `sms`. If that doesn't match either, the application doesn't start, and the error lists the beans it found. When you need every implementation, ask for a `List<Channel>`.

## Beans are shared between requests

A bean's **scope** decides how many objects the container creates and how long they live. The default is **singleton**: the application context creates one object for each bean and shares it with everything that asks for it. Other scopes exist, such as prototype, which creates a new object each time one is asked for.

Sharing is efficient, but it leads to a kind of bug that's hard to find in testing. A web application handles many requests at once, on different threads, and they all use the same singleton. A field that holds something about one request is therefore shared with the others.

This service keeps a name in a field. Two requests use it at the same moment, one for Ines and one for Tom:

```java Greeter.java
import org.springframework.stereotype.Service;

@Service
public class Greeter {
    private String name;

    public void setName(String name) {
        this.name = name;
    }

    public String greet() {
        return "Hello, " + name;
    }
}
```

```java hidden
import callers.Calls;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
class GreeterApp {
    static void main(String[] args) {
        try (var app = SpringApplication.run(GreeterApp.class, args)) {
            var forInes = app.getBean(Greeter.class);
            var forTom = app.getBean(Greeter.class);
            Calls.show("greeter.setName(\"Ines\"), for request 1", () -> forInes.setName("Ines"));
            Calls.show("greeter.setName(\"Tom\"), for request 2", () -> forTom.setName("Tom"));
            Calls.show("greeter.greet(), for request 1", () -> forInes.greet());
        }
    }
}
```

```output
Call: greeter.setName("Ines"), for request 1
Call: greeter.setName("Tom"), for request 2
Call: greeter.greet(), for request 1
  Returned: Hello, Tom
```

Ines receives Tom's greeting, because the second request replaced the name before the first one used it. When requests arrive one at a time, every greeting is right, which is why such bugs often reach production. Spring doesn't make a singleton safe to use from several threads, so that remains your responsibility. The usual solution is to keep the bean stateless: pass the name as a parameter, and use fields only for dependencies and for settings that never change.

## Explain it

Answer out loud before you open the points: **what is dependency injection, and why would you use it?**

<details>
<summary>What a good answer covers</summary>

- A class receives its dependencies from an external source instead of creating them.
- That loosens the coupling, so you can replace an implementation, or use a fake in a test, without editing the class.
- It's a form of inversion of control, and it doesn't need a framework. In Spring, the application context creates the beans and passes them in.
- Constructor injection is the recommended choice, because the object has everything it needs as soon as it exists.
- It has a cost: the wiring is harder to follow, and in Spring, a missing bean is only discovered when the application starts.

</details>
