> **Authentication** is the process of verifying who someone is. **Authorization** is the process of deciding what they're allowed to do.

You need both, and each covers something that the other doesn't. An API can check every password correctly and still show one customer the data of another, because it never asked whether that customer was allowed to see it.

Spring Security handles authentication, and the rules that depend only on the URL. Rules that depend on your data, such as who owns a record, are still up to you, and those are the ones that are often missing.

## Rules for each endpoint

Spring Security puts a **filter chain** in front of your controllers. Each filter sees a request before they do, and can refuse it. One of them finds out who is asking, and the result is called the **principal**. The rules are read from top to bottom, and the first one that matches decides.

The website of a library has three pages. The opening hours are public, the loans are for anyone who is signed in, and the fines are only for the keeper. These are the rules, and the response that each page gives to a visitor who isn't signed in, to a reader and to the keeper:

```java SecurityConfig.java
import static org.springframework.security.config.Customizer.withDefaults;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {
    @Bean
    public SecurityFilterChain rules(HttpSecurity http) throws Exception {
        return http
            .authorizeHttpRequests(requests -> requests
                .requestMatchers("/opening-hours").permitAll()
                .requestMatchers("/admin/**").hasRole("KEEPER")
                .anyRequest().authenticated())
            .httpBasic(withDefaults())
            .build();
    }
}
```

```java hidden
import callers.Requests;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.web.bind.annotation.*;

@SpringBootApplication
class LibraryApp {
    static void main(String[] args) {
        try (var requests = Requests.to(LibraryApp.class)) {
            for (var path : new String[] {"/opening-hours", "/loans", "/admin/fines"}) {
                requests.getAs(path, "visitor", "reader", "keeper");
            }
        }
    }

    @Bean
    UserDetailsService users() {
        return new InMemoryUserDetailsManager(
            User.withUsername("reader").password("{noop}" + Requests.PASSWORD).roles("READER").build(),
            User.withUsername("keeper").password("{noop}" + Requests.PASSWORD).roles("KEEPER").build());
    }
}

@RestController
class LibraryController {
    @GetMapping({"/opening-hours", "/loans", "/admin/fines"})
    String page() {
        return "ok";
    }
}
```

```output
Request: GET /opening-hours
Response status for a visitor: 200 OK
Response status for a reader: 200 OK
Response status for a keeper: 200 OK

Request: GET /loans
Response status for a visitor: 401 Unauthorized
Response status for a reader: 200 OK
Response status for a keeper: 200 OK

Request: GET /admin/fines
Response status for a visitor: 401 Unauthorized
Response status for a reader: 403 Forbidden
Response status for a keeper: 200 OK
```

The visitor gets a 401 for the loans and the fines. The reader is signed in, but may not see the fines, and gets a 403.

End your rules with `anyRequest().authenticated()` or `denyAll()`. If someone adds an endpoint and forgets to write a rule for it, it's closed, and they notice at once. If the last rule were `permitAll()`, it would be open, and probably nobody would notice.

In your own project, add `spring-boot-starter-security`. From then on, every endpoint requires authentication until you say otherwise. Never store a password, only its hash. `PasswordEncoderFactories.createDelegatingPasswordEncoder()` uses bcrypt, which is slow on purpose and adds a random salt to each password, so stolen hashes are hard to turn back into passwords. Or let people sign in with an account that they have elsewhere, through `oauth2Login()`. The lesson on [OAuth 2.0 and OpenID Connect](/lessons/oauth) explains how that works.

## Check who owns the data

A reader who is signed in asks for `/loans/41`, but loan 41 belongs to someone else. The rules above let the request through, because the reader has signed in, and a filter can't know who borrowed what. Only your code knows that.

If this check is missing, it's called **broken object level authorization**, or an insecure direct object reference (IDOR). It's the first entry in the OWASP API Security Top 10, and exploiting it takes no skill: you change the number in the URL.

In this repository, `findById` has the problem, and `findByIdFor` doesn't, because the owner is part of the query:

```java LoanRepository.java
import java.util.Optional;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class LoanRepository {
    private final JdbcClient db;

    public LoanRepository(JdbcClient db) {
        this.db = db;
    }

    public Optional<String> findById(long id) {
        return db.sql("select book from loan where id = ?")
            .param(id)
            .query(String.class)
            .optional();
    }

    public Optional<String> findByIdFor(long id, String owner) {
        return db.sql("select book from loan where id = ? and owner = ?")
            .params(id, owner)
            .query(String.class)
            .optional();
    }
}
```

```java hidden
import callers.Calls;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.jdbc.core.simple.JdbcClient;

@SpringBootApplication
class LoansApp {
    static void main(String[] args) {
        try (var app = SpringApplication.run(LoansApp.class, args)) {
            var db = app.getBean(JdbcClient.class);
            db.sql("create table loan (id int, owner varchar(20), book varchar(40))").update();
            db.sql("insert into loan values (40, 'reader', 'Emma'), (41, 'other', 'Dracula')").update();

            var loans = app.getBean(LoanRepository.class);
            Calls.show("loans.findById(41)", () -> loans.findById(41));
            Calls.show("loans.findByIdFor(41, \"reader\")", () -> loans.findByIdFor(41, "reader"));
            Calls.show("loans.findByIdFor(40, \"reader\")", () -> loans.findByIdFor(40, "reader"));
        }
    }
}
```

```output
Call: loans.findById(41)
  Returned: Optional[Dracula]
Call: loans.findByIdFor(41, "reader")
  Returned: Optional.empty
Call: loans.findByIdFor(40, "reader")
  Returned: Optional[Emma]
```

With the owner in the query, nobody can load the loan first and forget to check it afterward. Take the owner from the principal, with `@AuthenticationPrincipal` or a `Principal` parameter. The request itself can't be trusted for this, because anyone can write any name in it. Respond with a 404 for someone else's loan, so that you don't even confirm that it exists.

## Staying signed in

After someone has signed in, each of their requests has to show who it comes from. There are two common ways to do that:

- **A session.** The server remembers the user, and gives the browser a cookie with a random id. To sign someone out, the server forgets the session.
- **A token,** often a JWT. The client sends signed data that says who it is, and the server doesn't need to remember anything. It checks the signature, and then the claims inside: that the token hasn't expired (`exp`), that the right server issued it (`iss`), and that it's meant for this API (`aud`). The signature alone isn't enough, because an expired token has a valid one too.

The advantage of a token is also its weakness. Since the server remembers nothing, a stolen token works until it expires, so keep that time short.

## Protect cookies against CSRF

A browser adds your cookie to the requests to your site, and that can include one that another website triggered. An attack that uses this is called **cross-site request forgery**, or CSRF. To prevent it, Spring Security refuses a request that changes something, such as a `POST`, unless it carries a secret token that only your own pages contain.

Marking the cookie `SameSite` stops the browser from sending it with most of these requests. It's a good addition, and it doesn't replace the token, because it has gaps.

Whether you can turn the protection off depends on what the browser does by itself. It sends cookies, and it also sends the name and password of HTTP Basic, which the example above uses. In both cases, you need the protection. If your own code adds a header to every request, such as a bearer token, another website can't do the same, and `csrf(csrf -> csrf.disable())` is safe.

## Test the refusals

Write a test for each rule with someone who should be refused. A test with a user who's allowed passes even when the rule is missing, so it can't tell you that the rule works.

## Explain it

Answer out loud before you open the points: **how does signing in with a session differ from using a token, such as a JWT?**

<details>
<summary>What a good answer covers</summary>

- With a session, the server remembers the user, and the browser sends a cookie with a random id.
- With a token, the client sends signed data that says who it is, and the server remembers nothing.
- The server checks the signature, and that the token hasn't expired and is meant for this API.
- A session is easy to end. A stolen token works until it expires, so keep that time short.
- Cookies need protection against CSRF. A token that your own code sends in a header doesn't.

</details>
