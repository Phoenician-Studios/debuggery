In Java this is `PriorityQueue`, a heap in an array with the smallest on top. Give it a comparator to change what "smallest" means.

```java
record Job(String name, int priority) {}

void main() {
    var jobs = new PriorityQueue<>(Comparator.comparingInt(Job::priority));
    jobs.add(new Job("backup", 3));
    jobs.add(new Job("page the doctor", 1));
    jobs.add(new Job("send receipt", 2));
    while (!jobs.isEmpty()) IO.println(jobs.poll().name());

    var largestFirst = new PriorityQueue<Integer>(Comparator.reverseOrder());
    largestFirst.addAll(List.of(4, 9, 2));
    IO.println(largestFirst.peek());
}
```

```output
page the doctor
send receipt
backup
9
```

Printing one, or looping over it, goes through the array inside. Only `poll` gives you the items in order.

Here's the largest k with a heap that never holds more than k items.

```java
List<Integer> largest(int k, List<Integer> numbers) {
    var best = new PriorityQueue<Integer>();
    for (int number : numbers) {
        best.add(number);
        if (best.size() > k) best.poll();
    }
    return best.stream().sorted(Comparator.reverseOrder()).toList();
}

void main() {
    IO.println(largest(3, List.of(5, 12, 7, 3, 20, 9)));
}
```

```output
[20, 12, 9]
```

`remove(item)` and `contains` search the whole array, so they're O(n). `PriorityQueue` isn't safe to share between threads. `PriorityBlockingQueue` is.
