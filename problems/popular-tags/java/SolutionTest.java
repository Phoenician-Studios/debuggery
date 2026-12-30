import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import org.junit.jupiter.api.Test;

class SolutionTest {
    @Test
    void putsTheMostUsedTagFirst() {
        var tags = List.of("node", "css", "css", "git", "css", "node");
        assertEquals(List.of("css", "node"), Solution.popularTags(tags, 2));
    }

    @Test
    void returnsEveryTagWhenThereAreFewerThanTheLimit() {
        assertEquals(List.of("css"), Solution.popularTags(List.of("css"), 5));
    }

    @Test
    void noTagsGivesAnEmptyList() {
        assertEquals(List.of(), Solution.popularTags(List.of(), 3));
    }

    @Test
    void tagsUsedEquallyOftenAreInAlphabeticalOrder() {
        assertEquals(
                List.of("css", "node", "vue"),
                Solution.popularTags(List.of("vue", "css", "node"), 3));
        assertEquals(List.of("css", "Vue"), Solution.popularTags(List.of("Vue", "css"), 2));
        assertEquals(
                List.of("éclair", "eggs", "zebra"),
                Solution.popularTags(List.of("zebra", "éclair", "eggs"), 3));
    }

    @Test
    void tiesAreSettledBeforeTheListIsCutToTheLimit() {
        var tags = List.of("vue", "node", "css", "node");
        assertEquals(List.of("node", "css"), Solution.popularTags(tags, 2));
    }

    @Test
    void aTagCanShareItsNameWithSomethingBuiltIntoJavaScript() {
        var tags =
                List.of("constructor", "constructor", "css", "__proto__", "__proto__", "__proto__");
        assertEquals(List.of("__proto__", "constructor", "css"), Solution.popularTags(tags, 3));
    }

    @Test
    void countsOfTenAndMoreStillSortAsNumbers() {
        var tags = new ArrayList<>(Collections.nCopies(10, "css"));
        tags.addAll(Collections.nCopies(9, "git"));
        assertEquals(List.of("css", "git"), Solution.popularTags(tags, 2));
    }
}
