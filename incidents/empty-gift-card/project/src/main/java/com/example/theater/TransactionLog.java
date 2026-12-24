package com.example.theater;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.transaction.TransactionExecution;
import org.springframework.transaction.TransactionExecutionListener;

/** Writes down how each database transaction ends. */
@Component
public class TransactionLog implements TransactionExecutionListener {
  private static final Logger log = LoggerFactory.getLogger(TransactionLog.class);

  @Override
  public void afterCommit(TransactionExecution transaction, Throwable commitFailure) {
    log.info("transaction committed");
  }

  @Override
  public void afterRollback(TransactionExecution transaction, Throwable rollbackFailure) {
    log.info("transaction rolled back");
  }
}
