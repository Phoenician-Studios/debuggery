This problem is a version of a common interview question: **count the orders of each customer, including the customers without any**. Here, the customers are stations, and the orders are rides.

The solution uses a **left join**. It returns every row of the first table, together with the rows of the second table that match. If a row has no match, it's returned once, with `null` in the columns of the second table. In this solution, `station` is the first table, so every station stays in the result.

The query does the following:

1. Join each station with its rides in June. The dates are part of the condition after `on`, so they only decide which rides match.
2. Group the rows by the station's `id`, because two stations can have the same name. The `id` is the primary key, so every group has only one name, and the query can select `station.name` without grouping by it.
3. Count the rides of each group with `count(ride.id)`, which skips `null`. The row of a station without a ride in June therefore counts as 0.
4. Order the groups by that number, and by the name where the numbers are the same.

These are the rows of the example after the join, and what the count makes of them:

| Station  | `ride.id` | Count |
| -------- | --------- | ----- |
| Old Mill | null      | 0     |
| Harbor   | 3         | 1     |
| Museum   | 1 and 2   | 2     |

**Why the dates aren't in `where`:** The database applies `where` after the join. If the join only compares the stations, the row of Old Mill has its ride in May. `where` removes that row, because May isn't June, and Old Mill is missing from the result. A station that never had a ride is missing too. Its row has `null` as the date, and `null >= '2026-06-01'` isn't true.

**Why June ends before July 1:** Compared with a moment, `'2026-06-30'` is midnight at the start of that day. A range that ends there leaves out nearly every ride of June 30. `started_at < '2026-07-01'` includes the whole day, and it works the same way for every month.

**Another correct answer:** Select the name, and count the rides of that station in a subquery with `count(*)`, which returns 0 when it finds none. PostgreSQL runs that subquery again for every station. That's fine for one station or a few. For all of them, prefer the join, because it can read the rides once. It also takes only one more expression to add a second number, such as the time of the last ride.

### A follow-up question

Answer out loud before you open this: **the city has ten million rides now, and the query has become slow. What do you do?**

<details>
<summary>What a good answer covers</summary>

- Look at the query plan first, with `explain analyze`. If the database reads the whole `ride` table to find the rides of one month, an index can help.
- An index on `started_at` lets it read only the rides in June. The smaller June's share of the rides is, the more that saves.
- The index works because the query compares the column itself with two moments. With `extract(month from started_at) = 6`, the database can't use it.
- An index on `(started_at, station_id)` has both columns that the join needs. If the query then counts `ride.station_id` and not `ride.id`, the database may not have to read the table at all.

The lesson [Query plans](/lessons/db-query-plans) shows how to read one.

</details>
