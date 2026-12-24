package dev.debuggery.probe;

import jakarta.persistence.EntityManagerFactory;
import org.hibernate.SessionFactory;
import org.springframework.transaction.support.TransactionSynchronizationManager;

/** What a @probe can ask about the database. Only added to Levels that use Spring Data JPA. */
public final class DatabaseProbe {
  private DatabaseProbe() {}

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
}
