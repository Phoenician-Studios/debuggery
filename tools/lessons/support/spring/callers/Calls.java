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

    private Calls() {}

    /** Prints the call as it's written here, then what it printed, and what it returned or threw. */
    public static void show(String call, Callable<?> code) {
        IO.println(call);
        var printed = new ByteArrayOutputStream();
        var console = System.out;
        System.setOut(new PrintStream(printed, true));
        String result;
        try {
            result = String.valueOf(code.call());
        } catch (Exception e) {
            result = e.getClass().getSimpleName() + ": " + e.getMessage();
        } finally {
            System.setOut(console);
        }
        printIndented(printed + result);
    }

    public static void show(String call, Action code) {
        show(call, () -> {
            code.run();
            return "";
        });
    }

    /** Prints a query with the rows that it finds under it. */
    public static void query(JdbcClient db, String sql) {
        show(sql, () -> {
            var rows = db.sql(sql).query().listOfRows();
            return rows.isEmpty() ? "(no rows)" : rows.stream().map(Calls::row).collect(Collectors.joining("\n"));
        });
    }

    private static String row(Map<String, Object> columns) {
        return columns.values().stream().map(String::valueOf).collect(Collectors.joining(", "));
    }

    private static void printIndented(String text) {
        text.lines().forEach(line -> IO.println("  " + line));
    }
}
