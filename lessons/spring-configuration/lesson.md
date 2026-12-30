> **Externalized configuration** is the practice of keeping the settings that differ between environments, such as URLs, limits and passwords, outside the code. The same build can then run on your laptop and in production.

When a setting is part of the code, changing it means building and releasing the application again, and the build that you tested isn't the one that goes to production. When it's outside, you can test one build and run exactly that one everywhere. It also means that a value can come from several places, and that a wrong one only shows up when the application runs.

## Where a setting comes from

Spring Boot reads settings from several sources. If two of them contain the same setting, the one with the higher **precedence** wins. These are four common sources, from the lowest precedence to the highest:

1. `application.properties` or `application.yaml` inside the application
2. the file for the active profile, such as `application-prod.yaml`
3. environment variables
4. arguments on the command line

The application can therefore contain sensible defaults, and one server can still override a single value.

Settings that belong together can be read into one record with `@ConfigurationProperties`. The application in this example synchronizes files. It gets its first two settings from the command line, and the third one from a default:

```java SyncSettings.java
import java.time.Duration;
import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

@ConfigurationProperties("sync")
public record SyncSettings(
    int maxFiles,
    List<String> folders,
    @DefaultValue("30s") Duration timeout) {}
```

```java hidden
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
class SyncApp {
    static void main() {
        String[] args = {"--sync.max-files=50", "--sync.folders=photos,notes"};
        try (var app = SpringApplication.run(SyncApp.class, args)) {
            IO.println("Command: java -jar sync.jar " + String.join(" ", args));
            IO.println("Settings: " + app.getBean(SyncSettings.class));
        }
    }
}
```

```output
Command: java -jar sync.jar --sync.max-files=50 --sync.folders=photos,notes
Settings: SyncSettings[maxFiles=50, folders=[photos, notes], timeout=PT30S]
```

Spring converted the text into a number, a list and a `Duration`, and it matched `max-files` to `maxFiles`. It finds the record because the application class is annotated with `@ConfigurationPropertiesScan`. As an environment variable, the same setting is called `SYNC_MAXFILES`.

For a single setting, `@Value("${sync.max-files}")` works as well. A record keeps the names in one place, and a test can create one with `new`. It can also contain validation rules. If you add `@Validated`, the application doesn't start with a setting that breaks one, so you find the mistake during the release and not when the first customer runs into it.

## Choose beans with a profile

A **profile** is a name for a set of circumstances, such as `dev` or `prod`. The active profile can select a settings file, and it can decide which beans exist. In this example, the application sends real emails only in production, so that a developer can't email a customer by mistake:

```java Mailer.java
public interface Mailer {
    void send(String text);
}
```

```java SmtpMailer.java
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

@Component
@Profile("prod")
public class SmtpMailer implements Mailer {
    @Override
    public void send(String text) {
        IO.println("sent: " + text); // stands in for a mail server
    }
}
```

```java LoggingMailer.java
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

@Component
@Profile("!prod")
public class LoggingMailer implements Mailer {
    @Override
    public void send(String text) {
        IO.println("only logged: " + text);
    }
}
```

```java hidden
import callers.Calls;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
class PostApp {
    static void main(String[] args) {
        try (var app = SpringApplication.run(PostApp.class, "--spring.profiles.active=prod")) {
            var mailer = app.getBean(Mailer.class);
            Calls.show("mailer.send(\"Welcome!\"), with the profile prod", () -> mailer.send("Welcome!"));
        }
        try (var app = SpringApplication.run(PostApp.class)) {
            var mailer = app.getBean(Mailer.class);
            Calls.show("mailer.send(\"Welcome!\"), without a profile", () -> mailer.send("Welcome!"));
        }
    }
}
```

```output
Call: mailer.send("Welcome!"), with the profile prod
  Printed: sent: Welcome!
Call: mailer.send("Welcome!"), without a profile
  Printed: only logged: Welcome!
```

Keep profiles for a few large differences like this one. If only a value differs, an ordinary setting is enough, and every extra profile is another variant of the application that you'd have to test.

## Keep secrets out of the repository

Never put passwords or keys in a settings file in the repository, even if the repository is private. Everyone with a copy can read them, and they remain in the history after you delete them. Pass them to the application as environment variables or from a secret store, and let it stop at startup when one is missing.

## What Spring Boot configures for you

Much of Spring Boot consists of configuration that switches itself on, which is called **auto-configuration**. It looks at the libraries on the classpath, checks whether you've defined your own bean for the job, and creates one if you haven't. That's why a project with Spring's JDBC support and a database driver gets a connection pool, and why declaring your own `DataSource` replaces it.

When you don't know where a bean came from, start the application with `--debug`. It then prints what was configured, and why.
