import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class SolutionTest {
    /** `Map.of` refuses null. */
    private static Map<String, Object> syncIsNull() {
        var settings = new HashMap<String, Object>();
        settings.put("sync", null);
        return settings;
    }

    @Test
    void changesOneSettingAndKeepsTheRest() {
        var settings =
                Solution.mergeSettings(
                        Map.of("theme", "light", "wrap", true), Map.of("theme", "dark"));
        assertEquals(Map.of("theme", "dark", "wrap", true), settings);
    }

    @Test
    void changingPartOfAGroupKeepsTheRestOfTheGroup() {
        var defaults = Map.of("editor", Map.of("fontSize", 14, "wrap", true));
        var changes = Map.of("editor", Map.of("fontSize", 18));
        assertEquals(
                Map.of("editor", Map.of("fontSize", 18, "wrap", true)),
                Solution.mergeSettings(defaults, changes));
    }

    @Test
    void groupsInsideGroupsAreMergedToo() {
        var defaults =
                Map.of("editor", Map.of("cursor", Map.of("blink", true, "width", 1), "wrap", true));
        var changes = Map.of("editor", Map.of("cursor", Map.of("width", 2)));
        assertEquals(
                Map.of("editor", Map.of("cursor", Map.of("blink", true, "width", 2), "wrap", true)),
                Solution.mergeSettings(defaults, changes));
    }

    @Test
    void aListReplacesTheOldListInsteadOfMixingWithIt() {
        var defaults = Map.of("toolbar", List.of("bold", "italic", "link"));
        var changes = Map.of("toolbar", List.of("link"));
        assertEquals(changes, Solution.mergeSettings(defaults, changes));
    }

    @Test
    void nullAndAGroupCanReplaceEachOther() {
        var group = Map.of("sync", Map.of("hours", 1));
        assertEquals(syncIsNull(), Solution.mergeSettings(group, syncIsNull()));
        assertEquals(group, Solution.mergeSettings(syncIsNull(), group));
    }

    @Test
    void aSettingTheDefaultsNeverHeardOfIsKept() {
        var changes = Map.of("beta", Map.of("drawing", true));
        assertEquals(changes, Solution.mergeSettings(Map.of(), changes));
    }

    @Test
    void theInputsDontChangeNowOrLater() {
        var editor = new HashMap<>(Map.of("fontSize", 14));
        var toolbar = new ArrayList<>(List.of("bold"));
        var colors = new ArrayList<>(List.of("red"));
        var defaults = Map.of("editor", editor, "toolbar", toolbar);
        var changes = Map.of("editor", Map.of("fontSize", 18), "colors", colors);

        var settings = Solution.mergeSettings(defaults, changes);
        toolbar.add("link");
        colors.add("blue");
        editor.put("fontSize", 20);

        var expected =
                Map.of(
                        "editor", Map.of("fontSize", 18),
                        "toolbar", List.of("bold"),
                        "colors", List.of("red"));
        assertEquals(expected, settings);
    }
}
