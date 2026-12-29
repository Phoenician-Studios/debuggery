A city rents out bikes, and wants to know which stations are hardly used. Write a query that returns the name of every station and the number of rides that started there in June 2026.

```sql
create table station (
  id int primary key,
  name text not null
);

create table ride (
  id int primary key,
  -- where the ride started
  station_id int not null
    references station,
  started_at timestamptz not null
);
```

- A station without a ride in June has the number 0.
- The station with the fewest rides comes first. Stations with the same number are in alphabetical order.
- Two stations can have the same name. They're still two stations, with a row for each.
- June starts and ends at midnight in UTC. The database uses that time zone too, so `'2026-06-01'` is midnight in UTC.

For these rows, the query returns the result below them:

```sql
insert into station values (1, 'Harbor'), (2, 'Museum'), (3, 'Old Mill');
insert into ride values
  (1, 2, '2026-06-03 08:15'),
  (2, 2, '2026-06-12 17:40'),
  (3, 1, '2026-06-12 18:05'),
  (4, 3, '2026-05-20 09:30');
```

| name     | rides |
| -------- | ----- |
| Old Mill | 0     |
| Harbor   | 1     |
| Museum   | 2     |

The only ride from Old Mill was in May, so its number is 0. The names of your columns don't matter.
