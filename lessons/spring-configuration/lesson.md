> **Externalized configuration** means that settings which differ between environments, such as addresses, limits and passwords, are kept outside the code. The same build can then run on your laptop and in production.

Spring Boot collects settings from several places, and the most specific one wins.

From weakest to strongest, the ones you'll meet most:

1. `application.properties` or `application.yaml` inside the application
2. the file for the active profile, such as `application-prod.yaml`
3. environment variables
4. arguments on the command line

Read related settings into one record with `@ConfigurationProperties`.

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

Spring turned the text into a number, a list and a `Duration`. It also matched `max-files` to `maxFiles`. As an environment variable the same setting is `SYNC_MAXFILES`.

`@Value("${sync.max-files}")` works too, for a single setting. A record is easier to test, keeps the names in one place, and can carry validation rules. Add `@Validated` to it and the application won't start with a bad setting. You want to hear about it then, and not when the first customer does.

## Profiles

A profile is a name for a set of circumstances, such as `dev` or `prod`. It can choose a settings file, and it can choose which beans exist.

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

Use profiles for a few big differences. A single value that differs is just a setting.

## Secrets

Passwords and keys never go in a settings file in the repository, not even a private one. Give them to the running application as environment variables or from a secret store, and let it fail at startup when one is missing.

## How Spring Boot decides

Most of Spring Boot is configuration that switches itself on. It sees a library on the classpath, checks that you haven't made your own bean for the job, and creates one. That's why adding a database driver gives you a connection pool, and why declaring your own `DataSource` quietly replaces theirs. Start the application with `--debug` to see what was switched on and why.
