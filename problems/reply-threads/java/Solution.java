import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;

class Solution {
    record Post(String id, String replyTo, String text) {}

    record Conversation(Post post, List<Conversation> replies) {}

    static List<Conversation> buildThreads(List<Post> posts) {
        var byId = new LinkedHashMap<String, Conversation>();
        for (var post : posts) {
            byId.put(post.id(), new Conversation(post, new ArrayList<>()));
        }

        var topLevel = new ArrayList<Conversation>();
        for (var conversation : byId.values()) {
            var parent = byId.get(conversation.post().replyTo());
            var siblings = parent == null ? topLevel : parent.replies();
            siblings.add(conversation);
        }
        return topLevel;
    }
}
