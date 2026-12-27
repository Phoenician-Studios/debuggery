"""Runs the tests in test_solution.py, in the current folder, and prints a line for each one."""

import sys
import unittest


class PrintResults(unittest.TestResult):
    def addSuccess(self, test):
        print("✓", test._testMethodName)

    def addFailure(self, test, err):
        super().addFailure(test, err)
        print("✗", test._testMethodName)
        print(self.failures[-1][1])

    def addError(self, test, err):
        super().addError(test, err)
        print("✗", test)
        print(self.errors[-1][1])


sys.path.insert(0, ".")
unittest.defaultTestLoader.loadTestsFromName("test_solution").run(PrintResults())
