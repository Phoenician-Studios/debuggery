void main() {
    int items = 10;

    int steps = 0;
    for (int i = 0; i < items; i++) steps++;
    for (int i = 0; i < items; i++) steps++;
    IO.println("One after the other: " + steps + " steps");

    steps = 0;
    for (int i = 0; i < items; i++) {
        for (int j = 0; j < items; j++) steps++;
    }
    IO.println("One inside the other: " + steps + " steps");

    steps = 0;
    for (int i = 0; i < items; i++) {
        for (int j = i + 1; j < items; j++) steps++;
    }
    IO.println("Starting at the next one: " + steps + " steps");

    steps = 0;
    for (int i = 0; i < items; i++) {
        for (int day = 0; day < 7; day++) steps++;
    }
    IO.println("Inner loop of 7: " + steps + " steps");
}
