package callers;

import java.io.ByteArrayOutputStream;
import java.io.PrintStream;
import java.util.Map;
import java.util.concurrent.Callable;
import java.util.stream.Collectors;
import org.springframework.jdbc.core.simple.JdbcClient;

/**
 * Calls the code of an example, and prints each call with its result under it. Lessons show what
 * this prints, and never the code that makes the calls.
 */
public final class Calls {
    /** A call that returns nothing. */
    public interface Action {
        void run() throws Exception;
    }

    /** What {@link Action} returns, to tell it from a call that returned null. */
    private static final Object NOTHING = new Object();

    private Calls() {}

    /** Prints the call as it's written here, then what it printed, and what it returned or threw. */
    public static void show(String call, Callable<?> code) {
        IO.println("Call: " + call);
        var printed = new ByteArrayOutputStream();
        var console = System.out;
        System.setOut(new PrintStream(printed, true));
        String result;
        try {
            var returned = code.call();
            result = returned == NOTHING ? "" : "Returned: " + returned;
        } catch (Exception e) {
            result = "Threw: " + e.getClass().getSimpleName() + ": " + e.getMessage();
        } finally {
            System.setOut(console);
        }
        printed.toString().lines().forEach(line -> IO.println("  Printed: " + line));
        if (!result.isEmpty()) IO.println("  " + result);
    }

    public static void show(String call, Action code) {
        show(call, () -> {
            code.run();
            return NOTHING;
        });
    }

    /** Prints a query with the rows that it finds under it. */
    public static void query(JdbcClient db, String sql) {
        IO.println("Query: " + sql);
        var rows = db.sql(sql).query().listOfRows();
        if (rows.isEmpty()) IO.println("  No rows");
        rows.forEach(row -> IO.println("  Row: " + valuesOf(row)));
    }

    private static String valuesOf(Map<String, Object> columns) {
        return columns.values().stream().map(String::valueOf).collect(Collectors.joining(", "));
    }
}
