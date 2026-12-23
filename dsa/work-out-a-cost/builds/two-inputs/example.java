void main() {
    var customers = List.of("Ana", "Bo", "Cy");
    var orders = List.of("Cy", "Ana", "Cy", "Bo", "Ana");
    int steps = 0;

    var searched = new HashMap<String, Integer>();
    for (var customer : customers) {
        for (var buyer : orders) {
            steps++;
            if (buyer.equals(customer)) searched.merge(customer, 1, Integer::sum);
        }
    }
    IO.println("Search each time: " + steps + " steps");

    steps = 0;
    var counted = new HashMap<String, Integer>();
    for (var customer : customers) {
        steps++;
        counted.put(customer, 0);
    }
    for (var buyer : orders) {
        steps++;
        counted.merge(buyer, 1, Integer::sum);
    }
    IO.println("Build a map first: " + steps + " steps");
    IO.println("Same answer: " + searched.equals(counted));
}
