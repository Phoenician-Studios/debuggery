static class Entry<V> {
    final String key;
    V value;
    boolean removed = false;

    Entry(String key, V value) {
        this.key = key;
        this.value = value;
    }
}

static int badHash(String key) {
    return key.length();
}

class ProbingMap<V> {
    private List<Entry<V>> slots = emptySlots(8);
    /** Slots that aren't empty, including the ones marked as removed. */
    private int used = 0;

    V get(String key) {
        var entry = slots.get(locate(key));
        return entry == null ? null : entry.value;
    }

    void set(String key, V value) {
        var existing = slots.get(locate(key));
        if (existing != null) {
            existing.value = value;
            return;
        }
        if (used + 1 > slots.size() * 0.75) rebuild();
        slots.set(locate(key), new Entry<>(key, value));
        used++;
    }

    void delete(String key) {
        var entry = slots.get(locate(key));
        if (entry == null) return;
        entry.removed = true;
        entry.value = null;
    }

    String slots() {
        var text = new StringJoiner(" ");
        for (var entry : slots) text.add(entry == null ? "-" : entry.removed ? "x" : entry.key);
        return text.toString();
    }

    /** The slot that holds the key, or the empty slot where the search ended. */
    private int locate(String key) {
        int index = badHash(key) % slots.size();
        while (true) {
            var entry = slots.get(index);
            if (entry == null) return index;
            if (!entry.removed && entry.key.equals(key)) return index;
            index = (index + 1) % slots.size();
        }
    }

    private void rebuild() {
        var entries = new ArrayList<>(slots);
        entries.removeIf(entry -> entry == null || entry.removed);
        slots = emptySlots(Math.max(8, entries.size() * 2));
        used = entries.size();
        for (var entry : entries) slots.set(locate(entry.key), entry);
    }

    private List<Entry<V>> emptySlots(int count) {
        return new ArrayList<>(Collections.nCopies(count, null));
    }
}

void main() {
    var ages = new ProbingMap<Integer>();
    ages.set("Ana", 31);
    ages.set("Bea", 45);
    ages.set("Cy", 28);
    ages.set("Dee", 52);
    IO.println("Slots: " + ages.slots());

    ages.delete("Bea");
    IO.println("Bea removed: " + ages.slots());
    IO.println("Dee is " + ages.get("Dee"));

    ages.set("Eli", 19);
    ages.set("Fay", 60);
    ages.set("Gus", 37);
    IO.println("Rebuilt: " + ages.slots());
}
