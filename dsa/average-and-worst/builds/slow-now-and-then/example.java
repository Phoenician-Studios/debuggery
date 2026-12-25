String copies(int adds, IntUnaryOperator grow) {
    int room = 1;
    int copied = 0;
    int most = 0;
    for (int size = 0; size < adds; size++) {
        if (size == room) {
            copied += size;
            most = size;
            room = grow.applyAsInt(room);
        }
    }
    return copied + " copied, at most " + most + " in one add";
}

void main() {
    IO.println("Doubling: " + copies(1000, room -> room * 2));
    IO.println("One more each time: " + copies(1000, room -> room + 1));
}
