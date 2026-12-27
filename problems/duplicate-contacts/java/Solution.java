import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;

class Solution {
    record Contact(String name, String email) {}

    static List<Contact> withoutDuplicates(List<Contact> contacts) {
        var seen = new HashSet<String>();
        var kept = new ArrayList<Contact>();
        for (var contact : contacts) {
            String key = contact.email().strip().toLowerCase(Locale.ROOT);
            if (seen.add(key)) {
                kept.add(contact);
            }
        }
        return kept;
    }
}
