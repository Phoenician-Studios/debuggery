import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTimeout;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;

class SolutionTest {
    private static Solution.Post post(String id) {
        return post(id, null);
    }

    private static Solution.Post post(String id, String replyTo) {
        return new Solution.Post(id, replyTo, id);
    }

    /** The shape of the conversations with only the ids, such as "a(b(c) d)". */
    private static String outline(List<Solution.Conversation> conversations) {
        return conversations.stream()
                .map(
                        conversation -> {
                            var id = conversation.post().id();
                            var replies = conversation.replies();
                            return replies.isEmpty() ? id : id + "(" + outline(replies) + ")";
                        })
                .collect(Collectors.joining(" "));
    }

    @Test
    void putsAReplyUnderThePostItAnswers() {
        var question = new Solution.Post("a", null, "Which tent?");
        var answer = new Solution.Post("b", "a", "How cold will it get?");
        var expected =
                new Solution.Conversation(
                        question, List.of(new Solution.Conversation(answer, List.of())));
        assertEquals(List.of(expected), Solution.buildThreads(List.of(question, answer)));
    }

    @Test
    void noPostsGivesNoThreads() {
        assertEquals(List.of(), Solution.buildThreads(List.of()));
    }

    @Test
    void repliesCanHaveRepliesAndEveryLevelKeepsItsOrder() {
        var posts =
                List.of(post("a"), post("b", "a"), post("c", "b"), post("d", "a"), post("e"));
        assertEquals("a(b(c) d) e", outline(Solution.buildThreads(posts)));
    }

    @Test
    void aReplyCanBeListedBeforeThePostItAnswers() {
        var posts = List.of(post("c", "b"), post("b", "a"), post("a"));
        assertEquals("a(b(c))", outline(Solution.buildThreads(posts)));
    }

    @Test
    void aReplyToADeletedPostMovesToTheTopLevelWithItsOwnReplies() {
        var posts = List.of(post("a"), post("b", "deleted"), post("c", "b"));
        assertEquals("a b(c)", outline(Solution.buildThreads(posts)));
    }

    @Test
    void thePostsYouPassInStayAsTheyWere() {
        var posts = new ArrayList<>(List.of(post("a"), post("b", "a")));
        Solution.buildThreads(posts);
        assertEquals(List.of(post("a"), post("b", "a")), posts);
    }

    @Test
    void handles20000PostsInHalfASecond() {
        // Every reply answers one of the last 100 posts.
        var posts =
                IntStream.range(0, 20_000)
                        .mapToObj(i -> post("" + i, i < 19_900 ? "" + (19_900 + i % 100) : null))
                        .toList();
        var threads = assertTimeout(Duration.ofMillis(500), () -> Solution.buildThreads(posts));
        assertEquals(100, threads.size());
        assertTrue(threads.stream().allMatch(thread -> thread.replies().size() == 199));
    }
}
