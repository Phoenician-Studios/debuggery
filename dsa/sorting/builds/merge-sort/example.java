record Order(String customer, int minutes) {
    @Override
    public String toString() {
        return customer + " " + minutes;
    }
}

List<Order> mergeSort(List<Order> orders) {
    if (orders.size() <= 1) return orders;
    int middle = orders.size() / 2;
    return merge(
            mergeSort(orders.subList(0, middle)),
            mergeSort(orders.subList(middle, orders.size())));
}

List<Order> merge(List<Order> left, List<Order> right) {
    var merged = new ArrayList<Order>(left.size() + right.size());
    int l = 0;
    int r = 0;
    while (l < left.size() && r < right.size()) {
        if (left.get(l).minutes() <= right.get(r).minutes()) merged.add(left.get(l++));
        else merged.add(right.get(r++));
    }
    merged.addAll(left.subList(l, left.size()));
    merged.addAll(right.subList(r, right.size()));
    return merged;
}

void main() {
    var orders = List.of(
            new Order("Ana", 20),
            new Order("Bo", 5),
            new Order("Cy", 20),
            new Order("Di", 10),
            new Order("Eve", 5));
    IO.println(String.join(", ", mergeSort(orders).stream().map(Order::toString).toList()));
}
