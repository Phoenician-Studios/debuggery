In a Spring application you rarely write `new` for your own services. You mark a class, Spring creates one object from it when the application starts, and hands that object to whoever asks. An object Spring looks after is called a bean.

You ask by naming the type in your constructor. That's all dependency injection is.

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

`@Service`, `@Repository` and `@Component` all make a bean. The different names tell the reader what the class is for. `@RestController` does too, and also makes it answer requests.

## Why the constructor

You'll see `@Autowired` on fields in older code. The constructor is better for three reasons. The field can be `final`. A test can call `new TripPlanner(fakeWeather)` with no Spring at all. And a class that needs nine things has a constructor with nine parameters, which tells you it does too much.

## Two beans of the same type

If two classes implement the interface you ask for, Spring won't guess. The application refuses to start, and the message lists both. You can name a default with `@Primary`, or ask for a list and get all of them.

```java
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;
import java.util.List;

@SpringBootApplication
class AlertsApp {
    static void main(String[] args) {
        try (var app = SpringApplication.run(AlertsApp.class, args)) {
            app.getBean(Alerts.class).send("Gate changed");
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
    private final List<Channel> all;

    Alerts(Channel usual, List<Channel> all) {
        this.usual = usual;
        this.all = all;
    }

    void send(String text) {
        usual.send(text);
        IO.println("in an emergency, " + all.size() + " channels");
    }
}
```

```output
email: Gate changed
in an emergency, 2 channels
```

## One object for everyone

By default there is exactly one of each bean, shared by every request. Requests run at the same time on different threads, so a bean must not keep anything about the current request in a field.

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

Ines gets Tom's greeting. Pass the name as a parameter and the problem is gone. The fields of a bean should be the other beans it needs, and settings that never change.
