import java.util.ArrayDeque;
import java.util.Map;
import java.util.OptionalInt;

class Solution {
    private static final Map<Character, Character> OPENER_FOR =
            Map.of(')', '(', ']', '[', '}', '{');

    private record OpenBracket(char bracket, int position) {}

    static OptionalInt findBadBracket(String text) {
        var open = new ArrayDeque<OpenBracket>();

        for (int position = 0; position < text.length(); position++) {
            char character = text.charAt(position);
            if (OPENER_FOR.containsValue(character)) {
                open.addLast(new OpenBracket(character, position));
            } else if (OPENER_FOR.containsKey(character)) {
                var latest = open.pollLast();
                if (latest == null || latest.bracket() != OPENER_FOR.get(character)) {
                    return OptionalInt.of(position);
                }
            }
        }
        return open.isEmpty() ? OptionalInt.empty() : OptionalInt.of(open.getFirst().position());
    }
}
