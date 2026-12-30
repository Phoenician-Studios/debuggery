> A **self join** is a join of a table with itself. A **recursive query** is a common table expression that refers to its own result, so it can repeat such a join for as many steps as the data has.

Rows often refer to other rows of the same table. An employee has a manager, who's an employee too. A comment answers another comment, and a folder is inside another folder. You need a self join to go one step, for example to a person's manager, and a recursive query to go all the way.

This is the staff of a theater. Each row has the id of the person's manager, and Mila runs the place, so she has none. A table that stores a tree like this, with the parent's id in each row, is called an **adjacency list**. The query shows everybody with their manager:

```sql
create table employee (
  id int primary key,
  name text not null,
  salary int not null,
  manager_id int references employee
);
insert into employee values
  (1, 'Mila', 6200, null),
  (2, 'Ravi', 4800, 1),
  (3, 'Sofia', 5100, 1),
  (4, 'Tom', 5000, 2),
  (5, 'Yuki', 3900, 2),
  (6, 'Zoe', 3600, 5);

select employee.name, manager.name as manager
from employee
left join employee as manager on manager.id = employee.manager_id
order by employee.id;
```

```output
INSERT 6
 name  | manager
-------+---------
 Mila  | null
 Ravi  | Mila
 Sofia | Mila
 Tom   | Ravi
 Yuki  | Ravi
 Zoe   | Yuki
```

To the database, this is a [join](/lessons/db-joins) like any other. The table appears twice, so one of the two needs another name, which is called an **alias**. Choose one that says which part it plays. With `manager`, the condition reads like a sentence, and with `e1` and `e2`, you have to look up which is which every time.

It's a `left join`, because Mila has no manager. With a plain `join`, she'd be missing from the list.

## Compare a row with another one

"Which employees earn more than their manager?" is a common interview question, and it's the same join with a condition. The second query finds people who share a manager, as pairs:

```sql
create table employee (
  id int primary key,
  name text not null,
  salary int not null,
  manager_id int references employee
);
insert into employee values
  (1, 'Mila', 6200, null),
  (2, 'Ravi', 4800, 1),
  (3, 'Sofia', 5100, 1),
  (4, 'Tom', 5000, 2),
  (5, 'Yuki', 3900, 2),
  (6, 'Zoe', 3600, 5);

select employee.name, employee.salary, manager.salary as manager_salary
from employee
join employee as manager on manager.id = employee.manager_id
where employee.salary > manager.salary;

select a.name, b.name as colleague
from employee as a
join employee as b on b.manager_id = a.manager_id and b.id > a.id
order by a.id;
```

```output
INSERT 6
 name | salary | manager_salary
------+--------+----------------
 Tom  | 5000   | 4800
 name | colleague
------+-----------
 Ravi | Sofia
 Tom  | Yuki
```

Look at `b.id > a.id` in the second one. Without it, everybody would also be paired with themselves, and each pair would be there twice, once in each direction. The same pattern finds duplicates in a table, such as two customers with the same email address.

When you compare a row with the one before it, for example this month with the last one, a [window function](/lessons/db-window-functions) is often easier to read than a self join.

## Follow the whole tree

A self join goes one step. For the manager's manager, you'd add another join, and for the one above, a third. But "everybody who works under Ravi" has no fixed number of steps, and that's what a **recursive query** is for:

```sql
create table employee (
  id int primary key,
  name text not null,
  salary int not null,
  manager_id int references employee
);
insert into employee values
  (1, 'Mila', 6200, null),
  (2, 'Ravi', 4800, 1),
  (3, 'Sofia', 5100, 1),
  (4, 'Tom', 5000, 2),
  (5, 'Yuki', 3900, 2),
  (6, 'Zoe', 3600, 5);

with recursive team as (
  select id, name, 0 as steps from employee where name = 'Ravi'
  union all
  select employee.id, employee.name, team.steps + 1
  from team
  join employee on employee.manager_id = team.id
)
select name, steps from team order by steps, name;
```

```output
INSERT 6
 name | steps
------+-------
 Ravi | 0
 Tom  | 1
 Yuki | 1
 Zoe  | 2
```

It's a [CTE](/lessons/db-subqueries) with two parts, connected by [`union all`](/lessons/db-union):

1. The first part runs once and finds the start, which is Ravi.
2. The second part refers to `team`, and there it only sees the rows that were found in the iteration before. In the first iteration, that's Ravi, so it finds Tom and Yuki.
3. It runs again with Tom and Yuki, and finds Zoe. Then it runs with Zoe, and finds nobody.
4. When an iteration finds nothing new, the query ends. `team` now holds the rows of all iterations.

PostgreSQL's documentation calls the two parts the non-recursive term and the recursive term. SQL Server's calls them the anchor member and the recursive member.

To go up instead, from Zoe to the top, turn the condition around: `employee.id = team.manager_id`, with `manager_id` as one of the columns of `team`.

You could do the same in your program, with one query for each person. That's the [N+1 query problem](/lessons/db-orms), and a deep tree makes it worse. Here, it's a single query. Each iteration looks for rows by `manager_id`, so on a large table, that column needs an [index](/lessons/db-indexes).

## When the data has a cycle

In a tree, every path ends. But the table doesn't guarantee that it is a tree. If somebody makes Zoe the manager of Ravi by mistake, then Ravi is above Yuki, Yuki is above Zoe, and Zoe is above Ravi. That's a **cycle**, and the query above would go around it forever. `cycle` stops it:

```sql
create table employee (id int primary key, name text not null, manager_id int references employee);
insert into employee values (2, 'Ravi', null), (5, 'Yuki', 2), (6, 'Zoe', 5);
update employee set manager_id = 6 where name = 'Ravi';

with recursive team as (
  select id, name from employee where name = 'Ravi'
  union all
  select employee.id, employee.name
  from team
  join employee on employee.manager_id = team.id
) cycle id set is_repeated using path
select name, is_repeated, path from team;
```

```output
INSERT 3
UPDATE 1
 name | is_repeated | path
------+-------------+-------------------
 Ravi | f           | {(2)}
 Yuki | f           | {(2),(5)}
 Zoe  | f           | {(2),(5),(6)}
 Ravi | t           | {(2),(5),(6),(2)}
```

PostgreSQL remembers the ids on the way to each row, here in a column called `path`. When it comes to an id that's already there, it marks the row and doesn't go on from it. Add `where not is_repeated` to leave that row out.

You may read that `union` instead of `union all` is enough, because it drops rows that were already found. That only works if the repeated row is exactly the same. With a column like `steps`, which grows in every iteration, each row is new, and the query goes on forever.

If you know that the data can't be that deep, a condition such as `where team.steps < 50` in the second part also stops it, and works in databases that don't have `cycle`. The better protection is to refuse the change that would close a cycle. A `check` can't do that, because it only sees one row. So your code has to follow the managers up from the new one before it saves, and make sure that it doesn't meet the employee on the way. Two changes at the same moment can still close a cycle together, so check and save in one transaction at the level `serializable`, as in [Transactions from code](/lessons/db-transactions-from-code).

## Explain it

Answer out loud before you open the points: **a table of employees has a `manager_id`. How do you find everybody who earns more than their manager, and how do you find everybody who works under one person?**

<details>
<summary>What a good answer covers</summary>

- The first is a self join: the table is there twice, with an alias such as `manager`, joined on `manager.id = employee.manager_id`. Then compare the salaries.
- With an inner join, whoever has no manager is missing, which is right for this question. For a list of everybody, use a left join.
- The second has no fixed number of steps, so it's a recursive query.
- It has a start, `union all`, and a second part that joins the rows of the last iteration with the table. It ends when an iteration finds nothing.
- If the data can contain a cycle, stop it with `cycle` or with a limit on the depth.
- `manager_id` needs an index, because each iteration searches by it.

</details>
