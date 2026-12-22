package dev.debuggery.probe;

import jakarta.persistence.EntityManagerFactory;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import org.hibernate.SessionFactory;
import org.springframework.transaction.support.TransactionSynchronizationManager;

/**
 * Added to a Java Level only while it is recorded. Each @probe marker becomes a call to
 * Probe.hit, which appends one Hit per line to the file named by DEBUGGERY_PROBE_FILE. The
 * call sits in a try block, and if the probe's own expression throws, Probe.threw records
 * that instead, so watching the program never changes what it does.
 */
public final class Probe {
  private static int step = 0;

  private Probe() {}

  public static void hit(String id, Object value) {
    record(id, format(value));
  }

  /** Records that evaluating the probe's expression threw, the way the Node probe does. */
  public static void threw(String id, RuntimeException error) {
    String message = error.getMessage();
    record(id, "threw " + error.getClass().getSimpleName() + (message == null ? "" : ": " + message));
  }

  private static synchronized void record(String id, String value) {
    step += 1;
    String file = System.getenv("DEBUGGERY_PROBE_FILE");
    if (file == null) return;
    String line =
        "{\"id\":" + json(id) + ",\"step\":" + step + ",\"value\":" + json(value) + "}\n";
    try {
      Files.writeString(
          Path.of(file),
          line,
          StandardCharsets.UTF_8,
          StandardOpenOption.CREATE,
          StandardOpenOption.APPEND);
    } catch (IOException e) {
      throw new IllegalStateException("Could not record a probe hit", e);
    }
  }

  /** SQL statements Hibernate has prepared since the application started. */
  public static long queryCount() {
    return ProbeContext.get()
        .getBean(EntityManagerFactory.class)
        .unwrap(SessionFactory.class)
        .getStatistics()
        .getPrepareStatementCount();
  }

  /** Whether a database transaction is open at this point. */
  public static boolean inTransaction() {
    return TransactionSynchronizationManager.isActualTransactionActive();
  }

  private static String format(Object value) {
    if (value instanceof CharSequence text) return "\"" + text + "\"";
    return String.valueOf(value);
  }

  private static String json(String text) {
    StringBuilder out = new StringBuilder("\"");
    for (char c : text.toCharArray()) {
      switch (c) {
        case '"' -> out.append("\\\"");
        case '\\' -> out.append("\\\\");
        case '\n' -> out.append("\\n");
        case '\r' -> out.append("\\r");
        case '\t' -> out.append("\\t");
        default -> {
          if (c < 0x20) out.append(String.format("\\u%04x", (int) c));
          else out.append(c);
        }
      }
    }
    return out.append('"').toString();
  }
}
