package callers;

import java.io.IOException;
import org.springframework.boot.SpringApplication;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.ClientHttpResponse;
import org.springframework.web.client.RestClient;
import tools.jackson.core.util.DefaultPrettyPrinter;
import tools.jackson.core.util.Separators;
import tools.jackson.databind.json.JsonMapper;

/**
 * Starts the application of an example, sends it requests, and prints each request with its
 * response under it. Every part has a label that says what it is. Lessons show what this prints,
 * and never the code that calls it.
 */
public final class Requests implements AutoCloseable {
    /** The password of every user in an example. */
    public static final String PASSWORD = "example-only";

    /** Jackson writes "id" : 1 and [ ] unless told otherwise. */
    private static final DefaultPrettyPrinter ONE_PROPERTY_PER_LINE = new DefaultPrettyPrinter()
        .withSeparators(Separators.createDefaultInstance()
            .withObjectNameValueSpacing(Separators.Spacing.AFTER)
            .withArrayEmptySeparator(""));

    private static final JsonMapper JSON = new JsonMapper();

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
        printRequest("POST " + path);
        printBody("Request", formatted(json));
        printResponse(client.post().uri(path).contentType(MediaType.APPLICATION_JSON).body(json));
    }

    /** Asks for a page as each of these users, and prints only the statuses. A visitor isn't signed in. */
    public void getAs(String path, String... users) {
        printRequest("GET " + path);
        for (var user : users) {
            var request = client.get().uri(path).headers(headers -> {
                if (!user.equals("visitor")) headers.setBasicAuth(user, PASSWORD);
            });
            var status = request.exchange((_, response) -> statusOf(response));
            IO.println("Response status for a " + user + ": " + status);
        }
    }

    /** An empty line sets each request apart from the response before it. */
    private void printRequest(String request) {
        IO.println((isFirst ? "" : "\n") + "Request: " + request);
        isFirst = false;
    }

    private void printResponse(RestClient.RequestHeadersSpec<?> request) {
        request.exchange((_, response) -> {
            IO.println("Response status: " + statusOf(response));
            var body = response.bodyTo(String.class);
            if (body != null && !body.isEmpty()) {
                printBody("Response", isJson(response) ? formatted(body) : body);
            }
            return true;
        });
    }

    private static void printBody(String sender, String body) {
        IO.println(sender + " body:\n" + body.indent(2).stripTrailing());
    }

    private static boolean isJson(ClientHttpResponse response) {
        var type = response.getHeaders().getContentType();
        return type != null && type.getSubtype().endsWith("json");
    }

    private static String formatted(String json) {
        return JSON.writer().with(ONE_PROPERTY_PER_LINE).writeValueAsString(JSON.readTree(json));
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
