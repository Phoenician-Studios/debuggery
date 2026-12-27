import java.util.HashSet;
import java.util.List;

class Solution {
    static int longestWithoutRepeat(List<String> songs) {
        var inWindow = new HashSet<String>();
        int start = 0;
        int longest = 0;

        for (var song : songs) {
            while (!inWindow.add(song)) {
                inWindow.remove(songs.get(start));
                start++;
            }
            longest = Math.max(longest, inWindow.size());
        }
        return longest;
    }
}
