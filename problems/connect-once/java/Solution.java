import java.util.function.Supplier;

class Solution {
    private record Finished<T>(T result) {}

    static <T> Supplier<T> once(Supplier<? extends T> setup) {
        return new Supplier<>() {
            private Finished<T> finished;

            @Override
            public synchronized T get() {
                if (finished == null) {
                    finished = new Finished<>(setup.get());
                }
                return finished.result();
            }
        };
    }
}
