static int hash(String key) {
    int result = 0;
    for (int i = 0; i < key.length(); i++) {
        result = result * 31 + key.charAt(i);
    }
    return result;
}

static class Entry<V> {
    final String key;
    V value;

    Entry(String key, V value) {
        this.key = key;
        this.value = value;
    }
}

class ChainedMap<V> {
    private List<List<Entry<V>>> buckets = emptyBuckets(4);
    private int size = 0;

    int size() {
        return size;
    }

    int bucketCount() {
        return buckets.size();
    }

    V get(String key) {
        var entry = find(key);
        return entry == null ? null : entry.value;
    }

    void set(String key, V value) {
        var existing = find(key);
        if (existing != null) {
            existing.value = value;
            return;
        }
        if (size + 1 > buckets.size() * 0.75) grow();
        bucketFor(key).add(new Entry<>(key, value));
        size++;
    }

    boolean delete(String key) {
        boolean removed = bucketFor(key).removeIf(entry -> entry.key.equals(key));
        if (removed) size--;
        return removed;
    }

    private Entry<V> find(String key) {
        for (var entry : bucketFor(key)) {
            if (entry.key.equals(key)) return entry;
        }
        return null;
    }

    private List<Entry<V>> bucketFor(String key) {
        // An int can be negative, and the index of a slot can't.
        return buckets.get(Integer.remainderUnsigned(hash(key), buckets.size()));
    }

    private void grow() {
        var old = buckets;
        buckets = emptyBuckets(old.size() * 2);
        for (var bucket : old) {
            for (var entry : bucket) bucketFor(entry.key).add(entry);
        }
    }

    private List<List<Entry<V>>> emptyBuckets(int count) {
        var empty = new ArrayList<List<Entry<V>>>();
        for (int i = 0; i < count; i++) empty.add(new ArrayList<>());
        return empty;
    }
}

void main() {
    IO.println("Hash of tea: " + hash("tea") + ", of eat: " + hash("eat"));

    var stock = new ChainedMap<Integer>();
    stock.set("tea", 12);
    stock.set("rice", 40);
    stock.set("salt", 7);
    IO.println(stock.size() + " entries in " + stock.bucketCount() + " buckets");

    stock.set("tea", 11);
    stock.set("oats", 3);
    IO.println(stock.size() + " entries in " + stock.bucketCount() + " buckets");

    IO.println("Tea in stock: " + stock.get("tea"));
    stock.delete("tea");
    IO.println("Tea in stock: " + Objects.requireNonNullElse(stock.get("tea"), "not found"));
}
