class Stack<T> {
    private final List<T> items = new ArrayList<>();

    boolean isEmpty() {
        return items.isEmpty();
    }

    void push(T item) {
        items.addLast(item);
    }

    T pop() {
        T top = peek();
        items.removeLast();
        return top;
    }

    T peek() {
        if (isEmpty()) throw new NoSuchElementException("The stack is empty");
        return items.getLast();
    }
}

final Map<Character, Character> closes = Map.of(')', '(', ']', '[', '}', '{');

boolean isBalanced(String text) {
    var open = new Stack<Character>();
    for (char character : text.toCharArray()) {
        if ("([{".indexOf(character) >= 0) open.push(character);
        var opener = closes.get(character);
        if (opener != null && (open.isEmpty() || !open.pop().equals(opener))) return false;
    }
    return open.isEmpty();
}

void main() {
    for (var text : List.of("f(a[0])", "(]", "(()", ")")) {
        IO.println(text + " is " + (isBalanced(text) ? "balanced" : "not balanced"));
    }
}
