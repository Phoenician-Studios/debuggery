import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.Optional;
import org.junit.jupiter.api.Test;

class SolutionTest {
    @Test
    void givesBackWhatYouStored() {
        var cache = new Solution.RecentCache<String>(2);
        cache.set("beach", "blue");
        assertEquals(Optional.of("blue"), cache.get("beach"));
        assertEquals(Optional.empty(), cache.get("forest"));
    }

    @Test
    void evictsTheValueThatHasGoneUnusedTheLongest() {
        var cache = new Solution.RecentCache<String>(2);
        cache.set("beach", "blue");
        cache.set("forest", "green");
        cache.set("city", "gray");
        assertEquals(Optional.empty(), cache.get("beach"));
        assertEquals(Optional.of("green"), cache.get("forest"));
        assertEquals(Optional.of("gray"), cache.get("city"));
    }

    @Test
    void readingAValueCountsAsUsingIt() {
        var cache = new Solution.RecentCache<Integer>(2);
        cache.set("a", 1);
        cache.set("b", 2);
        cache.get("a");
        cache.set("c", 3);
        assertEquals(Optional.of(1), cache.get("a"));
        assertEquals(Optional.empty(), cache.get("b"));
    }

    @Test
    void replacingAValueCountsAsUsingIt() {
        var cache = new Solution.RecentCache<Integer>(2);
        cache.set("a", 1);
        cache.set("b", 2);
        cache.set("a", 10);
        cache.set("c", 3);
        assertEquals(Optional.of(10), cache.get("a"));
        assertEquals(Optional.empty(), cache.get("b"));
    }

    @Test
    void replacingAValueDoesntEvictAnotherOne() {
        var cache = new Solution.RecentCache<Integer>(2);
        cache.set("a", 1);
        cache.set("b", 2);
        cache.set("b", 20);
        assertEquals(Optional.of(1), cache.get("a"));
        assertEquals(Optional.of(20), cache.get("b"));
    }

    @Test
    void lookingForSomethingThatIsntThereChangesNothing() {
        var cache = new Solution.RecentCache<Integer>(1);
        cache.set("a", 1);
        cache.get("b");
        assertEquals(Optional.of(1), cache.get("a"));
    }

    @Test
    void zeroIsAValueLikeAnyOther() {
        var cache = new Solution.RecentCache<Integer>(2);
        cache.set("a", 0);
        cache.set("b", 2);
        assertEquals(Optional.of(0), cache.get("a"));
        cache.set("c", 3);
        assertEquals(Optional.of(0), cache.get("a"));
    }

    @Test
    void keepsTheRightValuesThrough100000Calls() {
        var cache = new Solution.RecentCache<Integer>(1_000);
        for (int i = 0; i < 49_998; i++) {
            cache.set("photo " + i, i);
            cache.get("photo 0");
        }
        assertEquals(Optional.of(0), cache.get("photo 0"));
        assertEquals(Optional.of(49_997), cache.get("photo 49997"));
        assertEquals(Optional.of(48_999), cache.get("photo 48999"));
        assertEquals(Optional.empty(), cache.get("photo 48998"));
    }
}
