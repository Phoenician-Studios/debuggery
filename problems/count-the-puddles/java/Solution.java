import java.util.ArrayDeque;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

class Solution {
    private record Square(int row, int column) {
        List<Square> neighbors() {
            return List.of(
                    new Square(row - 1, column),
                    new Square(row + 1, column),
                    new Square(row, column - 1),
                    new Square(row, column + 1));
        }
    }

    static int countPuddles(List<String> floor) {
        var seen = new HashSet<Square>();
        int puddles = 0;
        for (int row = 0; row < floor.size(); row++) {
            for (int column = 0; column < floor.get(row).length(); column++) {
                var square = new Square(row, column);
                if (isWet(floor, square) && seen.add(square)) {
                    puddles++;
                    markPuddle(floor, square, seen);
                }
            }
        }
        return puddles;
    }

    /** Marks every square that's connected to the first one. */
    private static void markPuddle(List<String> floor, Square first, Set<Square> seen) {
        var toVisit = new ArrayDeque<Square>();
        toVisit.push(first);
        while (!toVisit.isEmpty()) {
            for (var next : toVisit.pop().neighbors()) {
                if (isWet(floor, next) && seen.add(next)) {
                    toVisit.push(next);
                }
            }
        }
    }

    private static boolean isWet(List<String> floor, Square square) {
        if (square.row() < 0 || square.row() >= floor.size()) {
            return false;
        }
        var row = floor.get(square.row());
        return square.column() >= 0
                && square.column() < row.length()
                && row.charAt(square.column()) == '~';
    }
}
