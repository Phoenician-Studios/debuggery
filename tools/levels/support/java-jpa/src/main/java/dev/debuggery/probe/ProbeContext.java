package dev.debuggery.probe;

import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.context.ApplicationContext;
import org.springframework.context.ApplicationContextAware;

/** Gives DatabaseProbe access to the running application, without the Level's code knowing. */
@AutoConfiguration
public class ProbeContext implements ApplicationContextAware {
  private static ApplicationContext context;

  static ApplicationContext get() {
    if (context == null) throw new IllegalStateException("The Spring context has not started");
    return context;
  }

  @Override
  public void setApplicationContext(ApplicationContext applicationContext) {
    context = applicationContext;
  }
}
