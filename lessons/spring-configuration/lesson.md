> **Externalized configuration** is the practice of keeping the settings that differ between environments, such as URLs, limits and passwords, outside the code. The same build can then run on your laptop and in production.

When a setting is part of the code, changing it means building and releasing the application again, and the build that you tested isn't the one that goes to production. When it's outside, you can test one build and run exactly that one everywhere. The price is that a value can now come from several places, and that a wrong one only shows up when the application runs.

## Where a setting comes from

Spring Boot reads settings from several sources. If two of them contain the same setting, the more specific one wins. These are the sources you'll meet most, from weakest to strongest:

1. `application.properties` or `application.yaml` inside the application
2. the file for the active profile, such as `application-prod.yaml`
3. environment variables
4. arguments on the command line

The application can therefore contain sensible defaults, and one server can still override a single value.

Settings that belong together can be read into one record with `@ConfigurationProperties`. The application in this example synchronizes files. It gets its first two settings from the command line, and the third one from a default:

```java
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;
import org.springframework.boot.context.properties.bind.DefaultValue;
import java.time.Duration;
import java.util.List;

@SpringBootApplication
@ConfigurationPropertiesScan
class SyncApp {
    static void main(String[] args) {
        String[] fromTheCommandLine = {"--sync.max-files=50", "--sync.folders=photos,notes"};
        try (var app = SpringApplication.run(SyncApp.class, fromTheCommandLine)) {
            IO.println(app.getBean(SyncSettings.class));
        }
    }
}

@ConfigurationProperties("sync")
record SyncSettings(
    int maxFiles,
    List<String> folders,
    @DefaultValue("30s") Duration timeout) {}
```

```output
SyncSettings[maxFiles=50, folders=[photos, notes], timeout=PT30S]
```

Spring converted the text into a number, a list and a `Duration`, and it matched `max-files` to `maxFiles`. As an environment variable, the same setting is called `SYNC_MAXFILES`.

For a single setting, `@Value("${sync.max-files}")` works as well. A record keeps the names in one place, and a test can create one with `new`. It can also contain validation rules. If you add `@Validated`, the application doesn't start with a setting that breaks one, so you find the mistake during the release and not when the first customer runs into it.

## Choose beans with a profile

A **profile** is a name for a set of circumstances, such as `dev` or `prod`. The active profile can select a settings file, and it can decide which beans exist. In this example, the application sends real emails only in production, so that a developer can't email a customer by mistake:

```java
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

@SpringBootApplication
class PostApp {
    static void main(String[] args) {
        try (var app = SpringApplication.run(PostApp.class, "--spring.profiles.active=prod")) {
            IO.println(app.getBean(Mailer.class).send("Welcome!"));
        }
        try (var app = SpringApplication.run(PostApp.class)) {
            IO.println(app.getBean(Mailer.class).send("Welcome!"));
        }
    }
}

interface Mailer {
    String send(String text);
}

@Component
@Profile("prod")
class RealMailer implements Mailer {
    public String send(String text) {
        return "sent for real: " + text;
    }
}

@Component
@Profile("!prod")
class PretendMailer implements Mailer {
    public String send(String text) {
        return "only logged: " + text;
    }
}
```

```output
sent for real: Welcome!
only logged: Welcome!
```

Keep profiles for a few large differences like this one. If only a value differs, an ordinary setting is enough, and every extra profile is another variant of the application that you'd have to test.

## Keep secrets out of the repository

Never put passwords or keys in a settings file in the repository, even if the repository is private. Everyone with a copy can read them, and they remain in the history after you delete them. Pass them to the application as environment variables or from a secret store, and let it stop at startup when one is missing.

## What Spring Boot configures for you

Much of Spring Boot consists of configuration that switches itself on, which is called **auto-configuration**. It looks at the libraries on the classpath, checks whether you've defined your own bean for the job, and creates one if you haven't. That's why a project with Spring's JDBC support and a database driver gets a connection pool, and why declaring your own `DataSource` replaces it.

When you don't know where a bean came from, start the application with `--debug`. It then prints what was configured, and why.
