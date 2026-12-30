The optimal solution uses a **set**, which is a collection of unique values. With a hash table behind it, checking whether it contains a value takes O(1) time on average. In this solution, the set contains the email address of every contact that was kept.

The addresses are **normalized** first, which means converting them to one standard form, so that two spellings of the same address become equal.

The algorithm goes through the contacts once. For each contact, it does the following:

1. Normalize the email address by removing the spaces before and after it and converting it to lowercase.
2. If the set already contains the normalized address, leave the contact out.
3. Otherwise, add the normalized address to the set and keep the contact.

The normalized address is only used for the comparison. The contacts in the result still have the address that was entered.

| Contact | Normalized address | Already in the set?   |
| ------- | ------------------ | --------------------- |
| Ana     | `ana@example.com`  | no, so it's kept      |
| Ana M.  | `ana@example.com`  | yes, so it's left out |

**Why it's faster than brute force:** The brute-force solution compares each contact with every contact that was kept before it, which takes O(n²) time if there are no duplicates. With the set, each contact needs only one lookup, so the algorithm takes O(n) time on average. In return, it needs O(n) space for the set.

### Time and space complexity

Answer out loud before you open this: **what's the time and space complexity?** Then what an interviewer often asks next: **what changes if the same emails are already next to each other?**

<details>
<summary>What a good answer covers</summary>

- **Time:** O(n) on average, where n is the number of contacts. It's one pass, and each lookup in the set is O(1) on average.
- **Space:** O(n) for the addresses in the set, when every email is different. The result takes up to O(n) as well.
- **The follow-up:** Then you only compare each address with the one before. The set isn't needed, and the extra space is O(1). Sorting first to get there costs O(n log n) and loses the original order.

New to costs like these? [Start with Big O](/big-o/reading-big-o).

</details>
