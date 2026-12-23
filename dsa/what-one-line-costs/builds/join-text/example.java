void main() {
    var pieces = Collections.nCopies(100, "ten letter");

    int copied = 0;
    var text = "";
    for (var piece : pieces) {
        text += piece;
        copied += text.length();
    }
    IO.println("Bit by bit: " + copied + " letters copied");

    var joined = String.join("", pieces);
    IO.println("Joined once: " + joined.length() + " letters copied");
    IO.println("Same text: " + text.equals(joined));
}
