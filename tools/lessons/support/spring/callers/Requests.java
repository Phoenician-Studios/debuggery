package callers;

import java.io.IOException;
import org.springframework.boot.SpringApplication;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.ClientHttpResponse;
import org.springframework.web.client.RestClient;

/**
 * Starts the application of an example, sends it requests, and prints each request with its
 * response under it. Lessons show what this prints, and never the code that calls it.
 */
public final class Requests implements AutoCloseable {
    /** The password of every user in an example. */
    public static final String PASSWORD = "example-only";

    private final ConfigurableApplicationContext app;
    private final RestClient client;
    private boolean isFirst = true;

    private Requests(ConfigurableApplicationContext app) {
        this.app = app;
        var port = app.getEnvironment().getProperty("local.server.port");
        this.client = RestClient.create("http://localhost:" + port);
    }

    public static Requests to(Class<?> application) {
        return new Requests(SpringApplication.run(application));
    }

    public void get(String path) {
        printRequest("GET " + path);
        printResponse(client.get().uri(path));
    }

    public void post(String path, String json) {
        printRequest("POST " + path + " " + json);
        printResponse(client.post().uri(path).contentType(MediaType.APPLICATION_JSON).body(json));
    }

    /** Asks for a page as each of these users, and prints only the statuses. A visitor isn't signed in. */
    public void getAs(String path, String... users) {
        printRequest("GET " + path);
        for (var user : users) {
            var request = client.get().uri(path).headers(headers -> {
                if (!user.equals("visitor")) headers.setBasicAuth(user, PASSWORD);
            });
            IO.println("  " + user + ": " + request.exchange((_, response) -> statusOf(response)));
        }
    }

    /** An empty line sets each request apart from the response before it. */
    private void printRequest(String request) {
        IO.println(isFirst ? request : "\n" + request);
        isFirst = false;
    }

    private static void printResponse(RestClient.RequestHeadersSpec<?> request) {
        request.exchange((_, response) -> {
            IO.println("  " + statusOf(response));
            var location = response.getHeaders().getFirst(HttpHeaders.LOCATION);
            if (location != null) IO.println("  Location: " + location);
            var body = response.bodyTo(String.class);
            if (body != null && !body.isEmpty()) IO.println("  " + body);
            return true;
        });
    }

    private static String statusOf(ClientHttpResponse response) throws IOException {
        var status = HttpStatus.valueOf(response.getStatusCode().value());
        return status.value() + " " + status.getReasonPhrase();
    }

    @Override
    public void close() {
        app.close();
    }
}
