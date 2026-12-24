> **Authentication** is checking who someone is. **Authorization** is checking what they're allowed to do.

In a web API, a request from someone who isn't signed in gets a 401, and a request for something they may not do gets a 403.

Spring Security puts a **filter chain** in front of your controllers. Each filter sees the request before they do and can refuse it. One of them finds out who is asking, and the result is called the **principal**. You describe the rules in one place. Rules are read from top to bottom, and the first one that fits decides.

The rules are in `SecurityRules`. The rest of the example makes two users and tries every address as nobody, as a reader and as a keeper.

```java
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.Customizer;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;

@SpringBootApplication
class LibraryApp {
    static void main(String[] args) {
        try (var app = SpringApplication.run(LibraryApp.class, args)) {
            var port = app.getEnvironment().getProperty("local.server.port");
            var client = RestClient.create("http://localhost:" + port);
            for (var path : new String[] {"/opening-hours", "/loans", "/admin/fines"}) {
                IO.println(path);
                IO.println("  nobody: " + status(client, path, null));
                IO.println("  reader: " + status(client, path, "reader"));
                IO.println("  keeper: " + status(client, path, "keeper"));
            }
        }
    }

    static int status(RestClient client, String path, String user) {
        return client.get().uri(path)
            .headers(headers -> {
                if (user != null) headers.setBasicAuth(user, "example-only");
            })
            .exchange((request, response) -> response.getStatusCode().value());
    }
}

@EnableWebSecurity
@org.springframework.context.annotation.Configuration
class SecurityRules {
    @Bean
    SecurityFilterChain rules(HttpSecurity http) throws Exception {
        return http
            .authorizeHttpRequests(requests -> requests
                .requestMatchers("/opening-hours").permitAll()
                .requestMatchers("/admin/**").hasRole("KEEPER")
                .anyRequest().authenticated())
            .httpBasic(Customizer.withDefaults())
            .build();
    }

    @Bean
    UserDetailsService users() {
        // {noop} means the password isn't hashed. That's for examples only.
        return new InMemoryUserDetailsManager(
            User.withUsername("reader").password("{noop}example-only").roles("READER").build(),
            User.withUsername("keeper").password("{noop}example-only").roles("KEEPER").build());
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
/opening-hours
  nobody: 200
  reader: 200
  keeper: 200
/loans
  nobody: 401
  reader: 200
  keeper: 200
/admin/fines
  nobody: 401
  reader: 403
  keeper: 200
```

End with `anyRequest().authenticated()` or `denyAll()`. A new address that nobody wrote a rule for is then closed, and someone notices. The other way round, it's open, and nobody does.

In a real project you add `spring-boot-starter-security`. From then on everything needs a login until you say otherwise. Never store a password, only its hash: `PasswordEncoderFactories.createDelegatingPasswordEncoder()` uses bcrypt, which is slow on purpose and mixes a random salt into each one, so stolen hashes are hard to turn back into passwords. Or let people sign in with an account they have elsewhere through `oauth2Login()`. The lesson on [OAuth 2.0 and OpenID Connect](/#/lessons/oauth) shows what happens then.

## Is it yours?

Now the reader is signed in and asks for `/loans/41`. The rules above say yes. But loan 41 is someone else's.

No filter can know that, because only your code knows what belongs to whom. A missing check here is called **broken object level authorization**, or an insecure direct object reference (IDOR). OWASP lists it as the first of its top ten API security risks, and trying it takes no skill: change the number in the address.

```java
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@SpringBootApplication
class LoansApp {
    static void main(String[] args) {
        try (var app = SpringApplication.run(LoansApp.class, args)) {
            var db = app.getBean(JdbcClient.class);
            db.sql("create table loan (id int, owner varchar(20), book varchar(40))").update();
            db.sql("insert into loan values (40, 'reader', 'Emma'), (41, 'other', 'Private')").update();

            var loans = app.getBean(LoanRepository.class);
            IO.println(loans.findById(41));
            IO.println(loans.findByIdFor(41, "reader"));
            IO.println(loans.findByIdFor(40, "reader"));
        }
    }
}

@Repository
class LoanRepository {
    private final JdbcClient db;

    LoanRepository(JdbcClient db) {
        this.db = db;
    }

    Optional<String> findById(long id) {
        return db.sql("select book from loan where id = ?").param(id).query(String.class).optional();
    }

    Optional<String> findByIdFor(long id, String owner) {
        return db.sql("select book from loan where id = ? and owner = ?")
            .params(id, owner)
            .query(String.class)
            .optional();
    }
}
```

```output
Optional[Private]
Optional.empty
Optional[Emma]
```

Put the owner in the query. Then there's no way to forget the check after loading. Take the owner from the session, with `@AuthenticationPrincipal` or a `Principal` parameter, and never from the request, where anyone can write what they like. Answer 404 for someone else's loan, so you don't even confirm that it exists.

## Staying signed in

After signing in, each request has to show who it's from. There are two usual ways.

- With a **session**, the server remembers the user and gives the browser a cookie with a random id. Signing someone out is easy: forget the session.
- With a **token**, often a JWT, the client sends signed data that says who it is. The server doesn't have to remember anything. It checks the signature, and then the claims inside: that the token hasn't expired (`exp`), and that it was issued by the right server (`iss`) for this API (`aud`). A valid signature alone isn't enough, because an expired token has one too. The price is that a stolen token works until it expires, so keep that time short.

## About CSRF

CSRF stands for cross-site request forgery: another website makes your user's browser send a request to yours, and the browser adds the user's cookie to it. To stop that, Spring Security refuses a `POST` without a secret token that only your own pages have. Whether you can switch that off depends on how your users prove who they are. If it's a cookie, you need the protection. If your client adds an `Authorization` header to every request, another site can't, and `csrf(csrf -> csrf.disable())` is fine.

## Test it

Write a test for each rule with someone who should be refused. The tests people write by themselves are signed in as someone who's allowed, and those pass just as well when the rule is missing.

## Explain it

Answer out loud before you open the points: **how does signing in with a session differ from using a token, such as a JWT?**

<details>
<summary>What a good answer covers</summary>

- With a session, the server remembers the user, and the browser sends a cookie with a random id.
- With a token, the client sends signed data that says who it is, and the server remembers nothing.
- The server checks the signature, and that the token hasn't expired and was meant for this API.
- A session is easy to end. A stolen token works until it expires, so keep that time short.
- Cookies need protection against CSRF. A token in the `Authorization` header doesn't.

</details>
