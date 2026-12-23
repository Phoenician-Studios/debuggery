import static org.junit.platform.engine.discovery.DiscoverySelectors.selectClass;

import org.junit.platform.engine.TestExecutionResult;
import org.junit.platform.launcher.TestExecutionListener;
import org.junit.platform.launcher.TestIdentifier;
import org.junit.platform.launcher.core.LauncherDiscoveryRequestBuilder;
import org.junit.platform.launcher.core.LauncherFactory;

/**
 * Runs the test classes it's given and prints a line for each test. Tests run in the alphabetical
 * order of their methods, so that a lesson's output is the same every time.
 */
class RunTests {
    static void main(String[] classNames) {
        var request = LauncherDiscoveryRequestBuilder.request()
            .configurationParameter(
                "junit.jupiter.testmethod.order.default",
                "org.junit.jupiter.api.MethodOrderer$MethodName");
        for (var name : classNames) request.selectors(selectClass(name));
        LauncherFactory.create().execute(request.build(), new PrintResults());
    }

    private static class PrintResults implements TestExecutionListener {
        @Override
        public void executionFinished(TestIdentifier test, TestExecutionResult result) {
            var problem = result.getThrowable();
            if (problem.isEmpty()) {
                if (test.isTest()) IO.println("✓ " + test.getDisplayName());
            } else {
                IO.println("✗ " + test.getDisplayName());
                IO.println(String.valueOf(problem.get().getMessage()).strip().indent(4).stripTrailing());
            }
        }

        @Override
        public void executionSkipped(TestIdentifier test, String reason) {
            IO.println("- " + test.getDisplayName() + " (skipped)");
        }
    }
}
