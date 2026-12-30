import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

class SolutionTest {
    @Test
    void undoGoesBackAndRedoGoesForward() {
        var history = new Solution.History<>("a", 10);
        history.change("b");
        history.change("c");
        history.undo();
        history.undo();
        assertEquals("a", history.current());
        history.redo();
        assertEquals("b", history.current());
        history.redo();
        assertEquals("c", history.current());
    }

    @Test
    void doesNothingWhenThereIsNothingToUndoOrRedo() {
        var history = new Solution.History<>("a", 10);
        history.undo();
        history.redo();
        assertEquals("a", history.current());
        history.change("b");
        history.redo();
        assertEquals("b", history.current());
    }

    @Test
    void aNewChangeThrowsAwayWhatCouldBeRedone() {
        var history = new Solution.History<>("a", 10);
        history.change("b");
        history.undo();
        history.change("x");
        history.redo();
        assertEquals("x", history.current());
        history.undo();
        assertEquals("a", history.current());
    }

    @Test
    void anEmptyStringAnd0AreStatesLikeAnyOther() {
        var text = new Solution.History<>("", 10);
        text.change("Hi");
        text.undo();
        assertEquals("", text.current());

        var zoom = new Solution.History<>(1, 10);
        zoom.change(0);
        zoom.change(2);
        zoom.undo();
        assertEquals(0, zoom.current());
        zoom.redo();
        assertEquals(2, zoom.current());
    }

    @Test
    void keepsOnlyTheLatestSteps() {
        var history = new Solution.History<>(0, 3);
        for (int state = 1; state <= 6; state++) {
            history.change(state);
        }
        for (int i = 0; i < 10; i++) {
            history.undo();
        }
        assertEquals(3, history.current());
    }

    @Test
    void twoEditorsDontShareAHistory() {
        var first = new Solution.History<>("a", 10);
        var second = new Solution.History<>("b", 10);
        first.change("a2");
        second.undo();
        assertEquals("b", second.current());
        assertEquals("a2", first.current());
    }
}
