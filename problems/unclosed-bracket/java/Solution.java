import java.util.ArrayDeque;
import java.util.Map;
import java.util.OptionalInt;

class Solution {
    private static final Map<Character, Character> OPENER_FOR =
            Map.of(')', '(', ']', '[', '}', '{');

    private record OpenBracket(char bracket, int index) {}

    static OptionalInt findBadBracket(String text) {
        var open = new ArrayDeque<OpenBracket>();

        for (int index = 0; index < text.length(); index++) {
            char character = text.charAt(index);
            if (OPENER_FOR.containsValue(character)) {
                open.addLast(new OpenBracket(character, index));
            } else if (OPENER_FOR.containsKey(character)) {
                var latest = open.pollLast();
                if (latest == null || latest.bracket() != OPENER_FOR.get(character)) {
                    return OptionalInt.of(index);
                }
            }
        }
        return open.isEmpty() ? OptionalInt.empty() : OptionalInt.of(open.getFirst().index());
    }
}
