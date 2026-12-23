int oneHalf(int n) {
    return n <= 1 ? 1 : 1 + oneHalf(n / 2);
}

int twoHalves(int n) {
    return n <= 1 ? 1 : 1 + twoHalves(n / 2) + twoHalves(n / 2);
}

int twoOneLess(int n) {
    return n == 0 ? 1 : 1 + twoOneLess(n - 1) + twoOneLess(n - 1);
}

void main() {
    IO.println("One call on half of 16: " + oneHalf(16) + " calls");
    IO.println("Two calls on halves of 16: " + twoHalves(16) + " calls");
    IO.println("Two calls on one less than 10: " + twoOneLess(10) + " calls");
}
