In Java, use `PriorityQueue`. It's a heap in an array with the smallest item on top, and a comparator decides what "smallest" means:

```java
record Job(String name, int priority) {}

void main() {
    var jobs = new PriorityQueue<>(Comparator.comparingInt(Job::priority));
    jobs.add(new Job("backup", 3));
    jobs.add(new Job("page the doctor", 1));
    jobs.add(new Job("send receipt", 2));
    while (!jobs.isEmpty()) IO.println("Next job: " + jobs.poll().name());

    var largestFirst = new PriorityQueue<Integer>(Comparator.reverseOrder());
    largestFirst.addAll(List.of(4, 9, 2));
    IO.println("Largest number: " + largestFirst.peek());
}
```

```output
Next job: page the doctor
Next job: send receipt
Next job: backup
Largest number: 9
```

Taking the items out one at a time, as `poll` does, is the only way to get them in order. If you print a `PriorityQueue` or loop over it, you get them in the order of the array inside.

This method finds the k largest numbers with a heap that holds at most k + 1 of them. After each add, it removes the smallest one again:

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
    IO.println("Three largest: " + largest(3, List.of(5, 12, 7, 3, 20, 9)));
}
```

```output
Three largest: [20, 12, 9]
```

`remove(item)` and `contains` search the whole array, so they're O(n). Several threads can't share a `PriorityQueue` safely. For that, there's `PriorityBlockingQueue`.
