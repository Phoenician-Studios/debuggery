List<String> reversedCopy(List<String> items) {
    var copy = new ArrayList<String>();
    for (int i = items.size() - 1; i >= 0; i--) copy.add(items.get(i));
    return copy;
}

void reverseInPlace(List<String> items) {
    for (int left = 0, right = items.size() - 1; left < right; left++, right--) {
        var held = items.get(left);
        items.set(left, items.get(right));
        items.set(right, held);
    }
}

void main() {
    var letters = new ArrayList<>(List.of("a", "b", "c", "d"));
    var copy = reversedCopy(letters);
    IO.println("New list: " + String.join(" ", copy) + ", room for " + copy.size() + " more items");
    reverseInPlace(letters);
    IO.println("In place: " + String.join(" ", letters) + ", room for 1 more item");
}
