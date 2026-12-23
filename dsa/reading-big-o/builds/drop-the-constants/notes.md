Say one way of doing a job needs 50 steps to set up and 3 for each item. Another has no setup and takes n × n steps.

With 5 items the second one wins. With 100 it's far behind, and with 1,000 the 50 and the 3 make no real difference to the comparison. O(n) against O(n²) says who wins in the end, whatever the constants are.

It doesn't say where they cross. For short lists the "worse" one is often faster, and that's why real sorts use a simple O(n²) loop for small pieces.
